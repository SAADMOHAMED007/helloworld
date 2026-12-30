const { chromium } = require("@playwright/test");
const login = require("./login.cjs");
chromium.launch().then(async (browser) => {
  try {
    const p = await browser.newPage();
    const { execFileSync } = require("node:child_process");
    const assert = require("node:assert/strict");
    const dc = (...args) =>
      execFileSync("docker", ["compose", "-p", "eduaudit", ...args], {
        encoding: "utf8",
      }).trim();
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
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    async function wait(predicate) {
      for (let i = 0; i < 36; i++) {
        if (predicate()) return;
        await sleep(2000);
      }
      throw Error("Délai de reprise dépassé");
    }
    assert.equal(
      process.env.EDU_RECOVERY_TEST,
      "eduaudit",
      "Réservé à la pile de test isolée",
    );
    assert(
      dc("ps", "--services", "--status", "running").includes(
        "analytics-service",
      ),
    );

    const token = await login(p, "admin");
    for (const service of ["analytics-service", "rabbitmq"]) {
      let id;
      dc("stop", service);
      try {
        const r = await fetch(
          "http://localhost:8090/internship-service/api/offres",
          {
            method: "POST",
            headers: {
              Authorization: "Bearer " + token,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              titre: "Reprise " + service,
              entreprise: "Test isolé",
              dureeMois: 2,
            }),
          },
        );
        assert.equal(r.status, 200);
        id = (await r.json()).idOffre;
        await sleep(7000);
        if (service === "analytics-service")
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
            /analytics.stage.queue\s+[1-9]/,
          );
        else
          assert.equal(
            dc(
              "exec",
              "-T",
              "mysql-stages",
              "sh",
              "-c",
              'MYSQL_PWD="$MYSQL_PASSWORD" mysql -u internship educonnect_stages -N -e "select count(*) from stage_event where id_offre=' +
                id +
                '"',
            ),
            "1",
          );
      } finally {
        dc("start", service);
      }
      await wait(
        () =>
          sql(
            "select count(*) from evenements_recus where routing_key='stage.cree' and donnees->>'idOffre'='" +
              id +
              "'",
          ) === "1",
      );
      console.log("PASS reprise", service, id);
    }
    const invalidCount = () => Number(dc("exec", "-T", "rabbitmq", "rabbitmqctl", "list_queues", "name", "messages_ready")
      .match(/analytics\.invalid\.dlq\s+(\d+)/)[1]);
    const before = invalidCount();
    const duplicate = "qa-" + Date.now();
    const publish = `import asyncio,os,aio_pika
async def run():
 c=await aio_pika.connect(host='rabbitmq',login=os.environ['RABBITMQ_USERNAME'],password=os.environ['RABBITMQ_PASSWORD'])
 async with c:
  ch=await c.channel()
  ex=await ch.get_exchange('educonnect.exchange')
  for body in [b'{"eventId":"${duplicate}","idOffre":9999}']*2+[b'bad-json']:
   await ex.publish(aio_pika.Message(body),routing_key='stage.cree')
asyncio.run(run())`;
    dc("exec", "-T", "analytics-service", "python", "-c", publish);
    await sleep(3000);
    assert.equal(
      sql(
        "select count(*) from evenements_recus where event_id='" +
          duplicate +
          "'",
      ),
      "1",
    );
    assert.equal(invalidCount(), before + 1);
    console.log("PASS doublon et quarantaine");
  } finally {
    await browser.close();
  }
});
