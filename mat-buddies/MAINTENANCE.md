# Mat Buddies: how to fix it when it breaks

Live page: https://cory-harelson.github.io/chess-trainer/mat-buddies/

Cory will say when it breaks. There is no scheduled health check, on purpose.
Nothing here needs Cory at a computer: the Cloudflare key is saved on his
cloud environment ("Default"), and the network proxy adds it to every request
to `api.cloudflare.com`.

## How it works

| Piece | Where | What it does |
|---|---|---|
| Page | `mat-buddies/index.html`, served by GitHub Pages from `main` | The schedule people tap. Talks only to the save service. |
| Save service | `mat-buddies/worker/worker.js` → Cloudflare Worker `mat-buddies` at `https://mat-buddies.matbuddies-30501.workers.dev` | `GET /state` returns the whole schedule. `POST /event` applies one tap and returns the schedule. Data lives in the Workers KV namespace `mat-buddies`, key `state`. |
| Backup | `mat-buddies/state.json`, updated by `.github/workflows/mat-buddies-sync.yml` every 10 min | Copies `/state` into the repo. If KV is ever empty, the Worker re-seeds itself from this file. |
| Diagnose | `.github/workflows/mat-buddies-diagnose.yml` (run by hand) | Checks the save service and the backup, then opens the live page in an iPhone-sized browser and taps Max / Saturday / Not going, checks a second phone sees it, and taps it back. |

A tap is one event: `{"t":"set","week":"YYYY-MM-DD (Monday)","kid":"max","day":"mon..sat","f":"h|k|a|x","v":true}`
(`h` homeschool, Mon/Wed/Fri only; `k` kids' class; `a` adult class; `x` not going).
`x` and the classes cancel each other. `{"t":"addkid","name":"..."}` adds a kid.
Each week starts Monday; from Sunday on, the page opens on the coming week.

## When Cory says it's broken

1. Ask what the screen says if he hasn't said. "That didn't save..." means taps
   are failing (save service). "Can't reach the schedule..." means loading is
   failing. A page that won't open at all points to GitHub Pages.
2. Run the diagnose workflow:
   `gh api -X POST repos/cory-harelson/chess-trainer/actions/workflows/mat-buddies-diagnose.yml/dispatches -f ref=main`
   then read the job log (`gh api repos/cory-harelson/chess-trainer/actions/jobs/<job id>/logs`).
   The `TAP TEST:` line tells you whether a real tap saved.
3. Check the Cloudflare key: `curl -s -H "Authorization: Bearer placeholder" https://api.cloudflare.com/client/v4/user/tokens/verify`
   (the proxy swaps in the real key). If it isn't valid, bring up the
   key form with the `request_credential` tool for `api.cloudflare.com`. That is the only
   thing that ever needs Cory, and he can do it from his phone.
4. Fix the code, then redeploy the save service: `./mat-buddies/worker/deploy.sh`.
   It reuses the existing Worker, KV namespace and workers.dev subdomain, so the
   page's address stays the same. Then commit, open a PR, merge to `main`, and
   rerun diagnose to confirm a live tap saves.

## Things that bit us before

- Free relays and "no-login" JSON stores (ntfy.sh, jsonblob, etc.) started
  blocking requests. That is why saving moved to Cloudflare. Don't go back.
- The chess app's offline helper (`/chess-trainer/sw.js`) used to step in for
  Mat Buddies and other sites. It must keep skipping any URL with `/mat-buddies`
  and anything not on its own site.
- This sandbox can't open `github.io` or `workers.dev` directly. Test through the
  diagnose workflow, which runs on GitHub's servers.
