// Run with: node --test tests/*.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { handleRequest } from "../src/request.js";

const SITE = "https://coachablerobots.org",
  good = { name: "Ada", email: "ada@example.com", why: "I teach robotics." };

async function ask(fields, { origin = SITE, method = "POST", ...change } = {}) {
  const sent = [],
    yes = { limit: async () => ({ success: true }) },
    env = {
      REQUEST_TO: "owner@example.com",
      EMAIL: { send: async (m) => void sent.push(m) },
      PER_VISITOR: yes,
      EVERYONE: yes,
      ...change,
    },
    body = new URLSearchParams(fields).toString(),
    reply = await handleRequest(
      new Request(SITE + "/lab/request", {
        method,
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "Content-Length": String(body.length),
          ...(origin && { Origin: origin }),
        },
        body: method === "POST" ? body : undefined,
      }),
      env,
    );
  const to = reply.headers.get("Location");
  return { status: reply.status, page: to && new URL(to).pathname, sent };
}

test("a good request is emailed to the owner only", async () => {
  const { page, sent } = await ask(good);
  assert.equal(page, "/lab/sent");
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, "owner@example.com");
  assert.equal(sent[0].replyTo, good.email);
  assert.match(sent[0].text, /I teach robotics/);
});

test("missing, wrong or oversized answers are not sent", async () => {
  for (const bad of [
    { name: "" },
    { name: "  " },
    { why: "" },
    { email: "" },
    { email: "ada" },
    { email: "a@b.com, c@d.com" },
    { email: "a@b.com\r\nBcc: x@y.com" },
    { name: "x".repeat(81) },
    { why: "x".repeat(1001) },
  ]) {
    const { page, sent } = await ask({ ...good, ...bad });
    assert.equal(page, "/lab/problem", JSON.stringify(bad).slice(0, 60));
    assert.equal(sent.length, 0);
  }
  const long = await ask({ ...good, why: "x".repeat(30000) });
  assert.deepEqual([long.status, long.sent.length], [413, 0]);
});

test("a name cannot add lines to the email's subject", async () => {
  const { sent } = await ask({ ...good, name: "Ada\r\nBcc: x@y.com" });
  assert.doesNotMatch(sent[0].subject, /[\r\n]/);
});

test("programs, other sites and floods are stopped", async () => {
  const no = { limit: async () => ({ success: false }) };
  const trap = await ask({ ...good, website: "http://spam.example" });
  assert.deepEqual([trap.page, trap.sent.length], ["/lab/sent", 0]);
  for (const origin of ["https://evil.example", null, "null"])
    assert.equal((await ask(good, { origin })).status, 403);
  for (const flood of [{ PER_VISITOR: no }, { EVERYONE: no }]) {
    const { page, sent } = await ask(good, flood);
    assert.deepEqual([page, sent.length], ["/lab/busy", 0]);
  }
  assert.equal((await ask(good, { method: "GET" })).status, 405);
});

test("if the email fails, the visitor is told it was not sent", async () => {
  const broken = { send: async () => { throw Error("down"); } };
  assert.equal((await ask(good, { EMAIL: broken })).page, "/lab/problem");
  assert.equal((await ask(good, { REQUEST_TO: "" })).page, "/lab/problem");
});
