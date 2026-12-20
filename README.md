# bacver

bacver is backward-compatible versioning, a short spec for version numbers.
MAJOR.MINOR.PATCH, where MAJOR changes only when something a caller relies on breaks or is taken away.
New or changed behaviour that callers need not react to is MINOR; fixes are PATCH.

Site: <https://bacver.org> (once deployed).

## Read the spec

The spec is one markdown file, [`spec/en.md`](spec/en.md), and it is also the home page of the site: a short summary, an introduction, 18 numbered rules, an FAQ, a comparison with SemVer 2.0.0, prior art and real examples.

## Layout

| Path | What |
|---|---|
| `spec/en.md` | The spec text (CC BY 4.0) |
| `site/` | HTML template, CSS, 404 page and security headers |
| `scripts/build.mjs` | Renders `spec/en.md` into `dist/` (uses `marked`, pinned) |
| `scripts/check.mjs` | Fails if a link or anchor in `dist/` is broken, or a script or external asset sneaks in |
| `wrangler.jsonc` | A Cloudflare Worker named `bacver` that serves `dist/` as static assets only (no server code), on the custom domain `bacver.org` |

No trackers, no cookies, no analytics, no JavaScript on the page.

## Build, preview, deploy

Needs Node 20 or newer.

```sh
npm ci                # install the pinned dependencies
npm test              # build dist/ and check links and anchors
npm run preview       # build, then serve on http://localhost:8787 (wrangler dev)
```

If you only want to look at the output, `npm run build && python3 -m http.server -d dist 8000` works too, apart from the 404 page and the headers.

Deploying is done by the site owner, never by CI (CI has no secrets):

```sh
npx wrangler login    # once, opens the browser
npm run deploy        # runs npm test, then wrangler deploy
```

Before the first deploy, `bacver.org` must be a zone in the same Cloudflare account; the custom-domain route in `wrangler.jsonc` creates the DNS record and the certificate. A redirect from `www.bacver.org` is not part of this repo; add it as a Cloudflare redirect rule if wanted. `workers_dev` is off, so the only address is the custom domain.

## Licenses

- The spec text (`spec/en.md`, the rendered site text and this README) is licensed under [CC BY 4.0](LICENSE).
- The site code (`scripts/`, `site/`, `wrangler.jsonc`, `package.json`, workflows) is licensed under the [MIT License](LICENSE-CODE).

See [CONTRIBUTING.md](CONTRIBUTING.md) to suggest a change.
