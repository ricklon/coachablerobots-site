import { handleJoin } from "./join.js";
import { handleRequest } from "./request.js";

// coachablerobots.org serves the start page. Every other name this Worker is
// attached to (the .com, the .net and the www names) redirects there permanently,
// keeping the path and query, so coachablerobots.com/x lands on .org/x.
const HOME = "coachablerobots.org";

// Short links on the main address.
const SHORT = {
  "/coglet": "https://coglet.coachablerobots.org/",
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname !== HOME) {
      url.hostname = HOME;
      url.protocol = "https:";
      url.port = "";
      return Response.redirect(url.toString(), 301);
    }
    const short = SHORT[url.pathname.replace(/\/+$/, "")];
    if (short) return Response.redirect(short, 302);
    if (url.pathname === "/lab/request") return handleRequest(request, env);
    if (url.pathname === "/join/request") return handleJoin(request, env);
    return env.ASSETS.fetch(request);
  },
};
