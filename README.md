# coachablerobots.org

The start page for the Coachable Robots projects, plus the forwarding that
sends `coachablerobots.com`, `coachablerobots.net` and the `www` names to `coachablerobots.org`.

One Cloudflare Worker (`coachablerobots-site`) does both: `src/index.js`
redirects (301, path and query kept) any host other than `coachablerobots.org`,
and serves `public/` for that one. The six custom domains are in
`wrangler.jsonc`; Cloudflare creates their DNS records and certificates.

```bash
npx wrangler dev        # local preview
npx wrangler deploy     # publish (needs `wrangler login` on the right account)
```

## Lab request form

`/lab/` lets people ask to see the invite-only lab. `src/request.js` emails each
request to the `REQUEST_TO` secret, which must be a verified destination address
in Cloudflare Email Routing (`npx wrangler secret put REQUEST_TO`). Nothing is
stored. To let someone in, add their email to the "Lab guests" policy in
Cloudflare Access. Tests: `node --test tests/*.test.mjs`.

## Interest list form

`/join/` collects who wants a workshop, a meeting or a lab visit, and when.
`src/join.js` emails each sign-up, with a subject that starts "Workshop
interest", "Meeting request" or "Lab visit" so the inbox can be filtered.
Replies go to the person who signed up. It sends to the `JOIN_TO` secret, or to
`REQUEST_TO` if that is not set; either must be a verified destination address
in Email Routing. `/join/?for=meeting` opens the form with that box ticked.

## Brand kit

Pushes to `main` deploy through GitHub Actions (`.github/workflows/deploy.yml`,
secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`).

`public/brand/` is the canonical Coachable Robots design kit (`cr.css`,
`theme.js`, `fonts/`, `icons/`, `DESIGN.md`), served at https://coachablerobots.org/brand/.
Other projects copy it rather than hotlinking. A copy also lives in the
user-level Claude Code skill `~/.claude/skills/coachable-robots-design/kit/`;
update that copy when the kit changes.
