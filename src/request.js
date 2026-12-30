// receive() is shared by the site's forms: this one and src/join.js.
// The "ask for an invitation" form on /lab/. Each request is emailed to the
// address in the REQUEST_TO secret. Nothing is stored here, and nobody is let
// in by it: adding a person to the lab's guest list is done by hand.
const LIMITS = { name: 80, email: 120, why: 1000 };
export const EMAIL = /^[^\s@<>"(),:;\\[\]]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/i;

const go = (url, page) => Response.redirect(new URL(page, url).toString(), 303);

/** The three answers, tidied, or null if any is missing or not sensible. */
export function read(form) {
  const text = (key) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  const name = text("name").replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " "),
    email = text("email"),
    why = text("why").replace(/\r\n/g, "\n");
  if (!name || !why || !EMAIL.test(email)) return null;
  if (name.length > LIMITS.name || email.length > LIMITS.email) return null;
  if (why.length > LIMITS.why) return null;
  return { name, email, why };
}

/**
 * Check a posted form and email it, then send the visitor to the form's
 * sent, busy or problem page. `form.read` returns the tidied answers or null;
 * `form.message` turns them into the email.
 */
export async function receive(request, env, { dir, read, message }) {
  const url = new URL(request.url);
  if (request.method !== "POST")
    return new Response(`Use the form at ${dir}/`, {
      status: 405,
      headers: { Allow: "POST" },
    });
  // Only our own page may send this form.
  if (request.headers.get("Origin") !== url.origin)
    return new Response("Please use the form on this site.", { status: 403 });
  if (!(Number(request.headers.get("Content-Length")) <= 20000))
    return new Response("That is too long.", { status: 413 });

  const visitor = request.headers.get("CF-Connecting-IP") ?? "unknown";
  const limits = await Promise.all([
    env.PER_VISITOR.limit({ key: visitor }),
    env.EVERYONE.limit({ key: dir.slice(1) }),
  ]);
  if (limits.some((l) => !l.success)) return go(url, `${dir}/busy`);

  let form;
  try {
    form = await request.formData();
  } catch {
    return go(url, `${dir}/problem`);
  }
  // People never see this box. Programs that fill in everything do.
  if (form.get("website")) return go(url, `${dir}/sent`);
  const answers = read(form);
  if (!answers) return go(url, `${dir}/problem`);

  try {
    const mail = message(answers, env);
    if (!mail.to) throw Error("no destination address is set");
    await env.EMAIL.send({ ...mail, replyTo: answers.email });
  } catch (error) {
    // No personal details in the log.
    console.error(`${dir} form not sent:`, error?.code ?? error?.message);
    return go(url, `${dir}/problem`);
  }
  return go(url, `${dir}/sent`);
}

export const handleRequest = (request, env) =>
  receive(request, env, {
    dir: "/lab",
    read,
    message: (ask, env) => ({
      from: { email: "lab@coachablerobots.org", name: "Coachable Robots Lab" },
      to: env.REQUEST_TO,
      subject: `Lab request from ${ask.name}`,
      text:
        `${ask.name} would like to see the lab.\n\n` +
        `Email: ${ask.email}\n\nWhy:\n${ask.why}\n\n--\n` +
        "The name and email are what the sender typed; neither has been checked.\n" +
        'To let them in, add the email to the "Lab guests" policy in Cloudflare\n' +
        "(Zero Trust > Access controls > Policies), then reply to tell them.\n",
    }),
  });
