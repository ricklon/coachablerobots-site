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
