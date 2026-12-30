// Run with: node --test tests/*.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { handleJoin } from "../src/join.js";

const SITE = "https://coachablerobots.org",
  good = { interest: "workshop", when: "weekends", soon: "now", name: "Ada", email: "ada@example.com", town: "Highland Park" };

async function join(fields, change = {}) {
  const sent = [],
    yes = { limit: async () => ({ success: true }) },
    env = {
      REQUEST_TO: "owner@example.com",
      EMAIL: { send: async (m) => void sent.push(m) },
      PER_VISITOR: yes,
      EVERYONE: yes,
      ...change,
    },
    body = new URLSearchParams(
      Object.entries(fields).flatMap(([k, v]) => [v].flat().map((one) => [k, one])),
    ).toString(),
    reply = await handleJoin(
      new Request(SITE + "/join/request", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "Content-Length": String(body.length),
          Origin: SITE,
        },
        body,
      }),
      env,
    );
  return { page: new URL(reply.headers.get("Location")).pathname, sent };
}

test("a sign-up is emailed, and replies go to the person", async () => {
  const { page, sent } = await join({ ...good, help: "Checking crop rows" });
  assert.equal(page, "/join/sent");
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, "owner@example.com");
  assert.equal(sent[0].replyTo, good.email);
  for (const part of [/Highland Park/, /weekends/, /next month or two/, /Checking crop rows/])
    assert.match(sent[0].text, part);
});

test("JOIN_TO is used when it is set", async () => {
  const { sent } = await join(good, { JOIN_TO: "hello@example.com" });
  assert.equal(sent[0].to, "hello@example.com");
});

test("the subject says what the person wants", async () => {
  const subject = async (change) => (await join({ ...good, ...change })).sent[0].subject;
  assert.equal(await subject({}), "Workshop interest: Highland Park, weekends");
  assert.equal(await subject({ interest: "lab" }), "Lab visit: Ada");
  assert.equal(await subject({ interest: ["workshop", "meeting"], group: "Town Library" }), "Meeting request: Town Library");
  assert.doesNotMatch(await subject({ town: "X\r\nBcc: x@y.com" }), /[\r\n]/);
});

test("missing, wrong or oversized answers are not sent", async () => {
  for (const bad of [
    { interest: [] }, { interest: "other" }, { name: " " }, { town: "" },
    { email: "ada" }, { group: "x".repeat(121) }, { help: "x".repeat(1001) },
  ]) {
    const { page, sent } = await join({ ...good, ...bad });
    assert.deepEqual([page, sent.length], ["/join/problem", 0], JSON.stringify(bad).slice(0, 60));
  }
});

test("the workshop formats picked are in the email", async () => {
  const { sent } = await join({ ...good, format: ["drive", "series", "other"] });
  assert.match(sent[0].text, /Would come to:\n- Two-hour session.*\n- After-school series.*\n\n/);
  assert.match((await join(good)).sent[0].text, /Would come to:\nnot given/);
});

test("timing is optional", async () => {
  const { page } = await join({ ...good, when: [], soon: [] });
  assert.equal(page, "/join/sent");
});

test("programs, floods and failed mail are handled", async () => {
  const trap = await join({ ...good, website: "x" });
  assert.deepEqual([trap.page, trap.sent.length], ["/join/sent", 0]);
  const no = { limit: async () => ({ success: false }) };
  assert.equal((await join(good, { EVERYONE: no })).page, "/join/busy");
  assert.equal((await join(good, { REQUEST_TO: "" })).page, "/join/problem");
});
