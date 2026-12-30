const { chromium } = require("@playwright/test");
chromium.launch().then(async (browser) => {
  try {
    const p = await browser.newPage();
    const assert = require("node:assert/strict");
    const token = await require("./login.cjs")(p, "enseignant");
    const gateway = "http://localhost:8090";
    await p.goto(gateway + "/swagger-ui/index.html");
    await p.locator(".topbar select").selectOption({ label: "Exam Service" });
    await p.locator(".info .title").filter({ hasText: "Exam" }).waitFor();
    const spec = await (
      await p.request.get(gateway + "/exam-service/v3/api-docs")
    ).json();
    console.log(
      spec.servers,
      Object.keys(spec.components.schemas),
      Object.keys(spec.paths["/api/examens"].post.responses),
    );
    assert.equal(spec.servers[0].url, "/exam-service");
    assert(
      spec.components.schemas.ExamenRequest &&
        spec.components.schemas.ResultatRequest,
    );
    await p.locator("button.authorize").first().click();
    await p.locator(".dialog-ux input").fill(token);
    await p.locator(".dialog-ux button.authorize").click();
    await p.locator(".dialog-ux button.btn-done").click();
    const block = p
      .locator(".opblock-get")
      .filter({ has: p.locator('[data-path="/api/examens"]') })
      .first();
    await block.locator(".opblock-summary").click();
    await block.locator(".try-out__btn").click();
    const req = p.waitForResponse(
      (r) =>
        r.url().startsWith(gateway + "/exam-service/api/examens") &&
        r.request().method() === "GET",
    );
    await block.locator(".execute").click();
    const res = await req;
    assert.equal(res.status(), 200);
    assert(
      (await res.request().headerValue("authorization")) === "Bearer " + token,
    );
    console.log("PASS", res.url(), res.status());
  } finally {
    await browser.close();
  }
});
