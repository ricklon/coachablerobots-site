// The interest list form on /join/. Each sign-up is emailed to the JOIN_TO
// secret, or to REQUEST_TO if that is not set. Nothing is stored here. The
// subject says what the person wants, so the inbox can be filtered by it.
import { EMAIL, receive } from "./request.js";

const LIMITS = { name: 80, email: 120, town: 80, group: 120, help: 1000 };
const INTEREST = {
  workshop: "Coming to a workshop",
  meeting: "Meeting about making a workshop for a group",
  lab: "Visiting the lab",
};
const FORMAT = {
  drive: "Two-hour session driving a robot through a scanned farm",
  build: "Build night, robot goes home with them",
  series: "After-school series over several weeks",
};
const WHEN = { days: "weekday daytime", evenings: "weekday evenings", weekends: "weekends" };
const SOON = {
  now: "in the next month or two",
  soon: "in three to six months",
  later: "later than six months",
  posted: "just keep me posted",
};

/** The answers, tidied, or null if a needed one is missing or not sensible. */
export function read(form) {
  const text = (key) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  const line = (key) => text(key).replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ");
  const picked = (key, from) => Object.keys(from).filter((k) => form.getAll(key).includes(k));
  const answers = {
    name: line("name"),
    email: text("email"),
    town: line("town"),
    group: line("group"),
    help: text("help").replace(/\r\n/g, "\n"),
    interest: picked("interest", INTEREST),
    format: picked("format", FORMAT),
    when: picked("when", WHEN),
    soon: picked("soon", SOON)[0],
  };
  if (!answers.name || !answers.town || !EMAIL.test(answers.email)) return null;
  if (!answers.interest.length) return null;
  for (const [key, most] of Object.entries(LIMITS)) if (answers[key].length > most) return null;
  return answers;
}

export function message(a, env) {
  const when = a.when.map((k) => WHEN[k]).join(", ") || "not given",
    soon = SOON[a.soon] ?? "not given";
  // Someone who wants several things is filed under the one needing a reply first.
  const subject = a.interest.includes("meeting")
    ? `Meeting request: ${a.group || a.name}`
    : a.interest.includes("workshop")
      ? `Workshop interest: ${a.town}, ${a.when.length ? when : soon}`
      : `Lab visit: ${a.name}`;
  return {
    from: { email: "hello@coachablerobots.org", name: "Coachable Robots" },
    to: env.JOIN_TO || env.REQUEST_TO,
    subject,
    text:
      `Name: ${a.name}\nEmail: ${a.email}\nTown: ${a.town}\n` +
      `Group: ${a.group || "not given"}\n\n` +
      `Interested in:\n${a.interest.map((k) => `- ${INTEREST[k]}`).join("\n")}\n\n` +
      `Would come to:\n${a.format.map((k) => `- ${FORMAT[k]}`).join("\n") || "not given"}\n\n` +
      `When: ${when}\nHow soon: ${soon}\n\n` +
      `What a robot could help with:\n${a.help || "not given"}\n\n--\n` +
      "Sent from the form at coachablerobots.org/join/. Reply to write to them.\n" +
      "These are what the sender typed; nothing has been checked.\n",
  };
}

export const handleJoin = (request, env) => receive(request, env, { dir: "/join", read, message });
