---
role: decision
created: 2026-06-18
last_updated: 2027-01-01
status: accepted
---

# Auth & personal layer

What the signed-in features are, how the app syncs, and why.

## Product model

- **Public wiki, optional account.** Reading and offline use never need a login.
- Login adds a **personal layer only**: synced bookmarks, recents and completions.
- Users **never edit articles**; articles are authored in git.
- No social features. Revisit after v3.

## Roadmap

| Version | Features |
| --- | --- |
| v0 (shipped) | Register, verify email, log in, reset password; sync bookmarks, recents, completions |
| v1 | Highlights (text-anchored, multi-colour) |
| v2 | Sticky notes and inline comments; profile |
| v3 | Margin notes, collections, tags, standalone notes, flashcards |

- Sync came first because it proves auth, database and per-user data with no text-anchoring risk.
- Text-anchoring is the hardest open problem: an anchor must survive article edits in git.

## Where data lives

| Data | Lives in | Why |
| --- | --- | --- |
| Articles | git | Already version-controlled |
| Users, sessions, personal data | database | Private, per user, changes at runtime |

- Rejected: mirroring article content into the database (two sources of truth, a sync job, no gain).
- An article is identified by `(wiki_id, path)`, not a foreign key. A renamed file orphans its rows; the app skips paths it can't resolve.
- Scroll position stays on the device.

## Stack and constraints

- Frontend: `wiki-fe` on GitHub Pages.
- Backend: `wiki-be` (Python, FastAPI, SQLAlchemy, Alembic) on Render.
- Database: SQLite, a single portable file. Postgres only if concurrency demands it.
- Email: Resend.
- Constraints behind these: own the data, portable, no recurring cost, no vendor lock-in.

## Session

- Server-side sessions with an opaque token, not JWT, so logout revokes at once.
- The token is returned by login and reset-password, stored in `localStorage` and sent as `Authorization: Bearer`.
- 30-day sliding lifetime; the database stores only its sha256.
- **Why not cookies:** frontend and backend are on different domains, and Safari's tracking prevention dropped the cross-site cookie, so users looked logged out right after login. With a bearer token, CSRF protection is not needed.
- Identity is held in memory only; `GET /auth/me` runs on page load when a token exists.
- A 401 clears the token and announces that the session expired; login and the `/auth/me` check handle their own 401.
- Login and logout propagate to other open tabs.

## How sync works

Code: `lib/storage/sync.ts`, `lib/storage/outbox.ts`, `lib/api.ts`.

- The server is the durable copy; `localStorage` is the instant read path.
- Signed out: writes stay local, with no API calls.
- Signed in: each write goes to a persisted **outbox**, then replays in order.
    - Network errors, timeouts, 429 and 5xx retry with backoff.
    - 401 stops the replay; other 4xx drop the entry.
    - A newer change replaces older queued changes to the same item.
    - Each change carries the time the user acted, so late replays order correctly.
- On load and login the server lists overwrite local ones, but only after the outbox is empty.

## Login and logout

- With local data present, login asks **Keep** or **Discard**.
    - Keep: `POST /sync/import` merges it with the account.
    - Discard: the local copy is cleared and the server's copy is loaded.
    - A failed import keeps the local copy and skips the pull.
- Logout never blocks: it gives unsent writes 2 seconds, then clears the local copy of synced data.

## API

Base path `/api/v1`, JSON.

| Area | Calls |
| --- | --- |
| Auth | `register`, `verify`, `login`, `logout`, `me`, `resend-verification`, `forgot-password`, `reset-password` (under `/auth`) |
| Bookmarks | `GET`, `POST`, `DELETE /bookmarks`; `DELETE /bookmarks/all` |
| Completions | `GET`, `POST`, `DELETE /completions` |
| Recents | `GET`, `POST /recents`; `DELETE /recents/all` |
| Import | `POST /sync/import` |
| Admin | `GET /admin/users`; `PATCH` role or status |

- Adds are idempotent. The server keeps the 6 newest recents.
- Verify and reset emails open the app at `/?mode=verify|reset&token=…`.
- Every auth endpoint is rate-limited per IP, and repeated failed logins lock the account for a while.
- Verification links expire in 24 hours, reset links in 1 hour.
- Resending verification always returns a generic success, so it doesn't reveal which emails exist.

## Password policy

All five, checked in both frontend and backend:

- At least 12 characters
- An uppercase letter
- A lowercase letter
- A digit
- A symbol (not a letter, number or whitespace)

## Email

- Verification and password reset, sent in the background so registration never hangs; resend covers a failed send.
- Without a custom domain, Resend test mode delivers only to the owner's address, so the account features are effectively single-user.

## Security rules

- CORS credentials stay off, and origins are never `*`.
- No secrets in either repo (gitleaks in pre-commit and CI; only `.env.example` committed).
- HTTPS only in production.

## Operations

- The free Render service sleeps, so the app pings `/health` to keep it warm.
- Backup: copy the SQLite file by hand; a scheduled dump or Litestream later.
- Cost: $0 is the floor; set a billing limit on any host that can charge.

## Open

- Highlight text-anchoring strategy.
- A custom domain would allow same-origin calls and email to real users.
