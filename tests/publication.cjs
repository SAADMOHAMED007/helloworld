const { chromium } = require("@playwright/test");
const login = require("./login.cjs");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const dc = (...args) =>
  execFileSync("docker", ["compose", "-p", "eduaudit", ...args], {
    encoding: "utf8",
  }).trim();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function wait(label, check) {
  for (let n = 0; n < 65; n++) {
    if (await check()) return console.log("PASS", label);
    await sleep(2000);
  }
  throw Error(label);
}
const base = "http://localhost:8090/exam-service/api/";
assert.equal(process.env.EDU_RECOVERY_TEST, "eduaudit");
assert(dc("ps", "--services", "--status", "running").includes("exam-service"));
chromium.launch().then(async (browser) => {
  try {
    const p = await browser.newPage();
    const token = await login(p, "enseignant");
    const headers = {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    };
    async function api(path, status = 200, method = "GET", body) {
      const r = await fetch(base + path, {
        method,
        headers,
        body: JSON.stringify(body),
      });
      console.log(method, path, r.status);
      assert.equal(r.status, status);
      return r.json();
    }
    for (const port of [8082, 8083]) {
      const r = await fetch(
        "http://localhost:" + port + "/actuator/prometheus",
        { headers },
      );
      assert.equal(r.status, 403);
    }
    assert.equal((await fetch(base + "examens")).status, 401);
    await api("examens/999999999", 404);
    const data = {
      matiere: "Validation",
      classe: "GL3-A",
      dateExamen: "2030-05-15",
      heureDebut: "10:00",
      dureeMinutes: 90,
      salle: "V" + Date.now(),
      typeExamen: "FINAL",
    };
    await api("examens", 400, "POST", { ...data, heureDebut: "23:30" });
    const { idExamen } = await api("examens", 201, "POST", data);
    await api("examens", 409, "POST", { ...data, heureDebut: "11:00" });
    assert(
      (await api("examens?q=" + data.salle + "&matiere=Valid&type=FINAL")).some(
        (e) => e.idExamen === idExamen,
      ),
    );
    const grade = { examenId: idExamen, etudiantId: 1, note: 15 };
    await api("resultats", 404, "POST", { ...grade, etudiantId: 999999999 });
    await api("resultats", 400, "POST", { ...grade, note: 21 });
    const { idResultat } = await api("resultats", 201, "POST", grade);
    await api("resultats", 409, "POST", grade);
    const path = "resultats/" + idResultat;
    const sql = (q) =>
      dc(
        "exec",
        "-T",
        "postgres-analytics",
        "psql",
        "-U",
        "analytics",
        "-d",
        "educonnect_analytics",
        "-Atc",
        q,
      );
    const where =
      " from evenements_recus where routing_key='resultat.publie' and donnees->>'idResultat'='" +
      idResultat +
      "'";
    // Une JVM redémarrée peut répondre avant sa prochaine collecte.
    // Une série absente donne NaN et ne valide jamais une attente de zéro.
    const metric = (name) =>
      Number(
        JSON.parse(
          dc(
            "exec",
            "-T",
            "prometheus",
            "wget",
            "-qO-",
            "http://localhost:9090/api/v1/query?query=exam_outbox_" + name,
          ),
        ).data.result[0]?.value[1],
      );
    await wait("première collecte Exam", () => Number.isFinite(metric("confirmed")));
    const before = metric("confirmed");
    assert.equal(metric("pending"), 0);
    try {
      dc("stop", "rabbitmq");
      await Promise.all([
        api(path + "/publier", 200, "PATCH"),
        api(path + "/publier", 200, "PATCH"),
      ]);
      await api(path, 409, "PUT", { note: 19 });
      await wait("outbox = 1 sans RabbitMQ", () => metric("pending") === 1);
      await sleep(11000);
      assert.equal(sql("select count(*)" + where), "0");
      dc("restart", "exam-service");
      await wait("H2 après redémarrage", async () => {
        const r = await fetch(base + path, { headers });
        return r.ok && (await r.json()).statutPublication === "PUBLIE";
      });
      dc("stop", "analytics-service");
      dc("start", "rabbitmq");
      await wait(
        "confirmation",
        () => metric("confirmed") === before + 1 && metric("pending") === 0,
      );
      assert.match(
        dc(
          "exec",
          "-T",
          "rabbitmq",
          "rabbitmqctl",
          "list_queues",
          "name",
          "messages_ready",
        ),
        /analytics\.resultat-publie\.queue\s+[1-9]/,
      );
      console.log("PASS file RabbitMQ");
    } finally {
      dc("start", "rabbitmq", "analytics-service");
    }
    await wait("Analytics", () => sql("select count(*)" + where) === "1");
    const payload = JSON.parse(sql("select donnees" + where));
    assert.equal(payload.idExamen, idExamen);
    assert.equal(payload.note, 15);
    console.log(
      "Événement",
      payload.eventId,
      "examen",
      idExamen,
      "résultat",
      idResultat,
    );
    dc(
      "exec",
      "-T",
      "analytics-service",
      "python",
      "-c",
      `import asyncio,os,aio_pika,sys
async def run():
 async with await aio_pika.connect(host='rabbitmq',login=os.environ['RABBITMQ_USERNAME'],password=os.environ['RABBITMQ_PASSWORD']) as c:
  ch=await c.channel()
  ex=await ch.get_exchange('educonnect.exchange')
  await ex.publish(aio_pika.Message(sys.argv[1].encode()),routing_key='resultat.publie')
asyncio.run(run())`,
      JSON.stringify(payload),
    );
    await sleep(4000);
    assert.equal(sql("select count(*)" + where), "1");
    await wait(
      "Gateway Analytics",
      async () =>
        (
          await fetch(
            "http://localhost:8090/analytics-service/api/analytics/events/resultats",
            { headers },
          )
        ).ok,
    );
    await p.getByRole("button", { name: "Actualiser" }).click();
    await p.getByText(payload.eventId).waitFor();
    console.log("PASS idempotence, Angular");
  } finally {
    await browser.close();
  }
});
