const realm = require("../infrastructure/keycloak/educonnect-realm.json");
module.exports = async function login(page, user, port = 4200) {
  await page.goto("http://localhost:" + port);
  await page
    .locator(port === 4200 ? ".btn-primary" : ".user .btn")
    .first()
    .click();
  await page.locator("#username").fill(user);
  await page
    .locator("#password")
    .fill(realm.users.find((u) => u.username === user).credentials[0].value);
  const response = page.waitForResponse(
    (r) =>
      r.url().endsWith("/openid-connect/token") &&
      r.request().method() === "POST",
  );
  await page.locator("#kc-login").click();
  const token = (await (await response).json()).access_token;
  if (!token) throw Error("Login failed");
  return token;
};
