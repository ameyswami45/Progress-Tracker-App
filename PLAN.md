# Progress Tracker — Plan

A personal "continue watching" board that grows into a tracker for anything with progress:
courses, playlists, series, movies, books, tasks.

## 1. Stack

| Layer    | Choice                                              | Hosting (free)            |
|----------|-----------------------------------------------------|---------------------------|
| Frontend | React + Vite + TypeScript + Tailwind CSS            | Vercel                    |
| Backend  | Node.js + Express + TypeScript + Mongoose           | Render (free web service) |
| Database | MongoDB Atlas, M0 free cluster (512 MB)             | Atlas                     |
| Auth     | Single-user password login → JWT                    | —                         |

**Repo layout:** one GitHub repo (monorepo) with `client/` and `server/`.
Vercel and Render both let you point a deploy at a sub-folder ("Root Directory"),
so one repo is enough and keeps changes to the API and UI in the same commit.

```
progress-tracker/
├── client/          # React app  → Vercel
├── server/          # Express API → Render
├── PLAN.md
└── README.md
```

**Known free-tier catch:** Render's free tier sleeps after ~15 min idle; the first request
then takes ~30–50 s. Mitigation: the frontend caches the last loaded data in localStorage
and shows it instantly, then refreshes in the background. (If it still annoys you later,
the API can move to Vercel serverless functions with no data changes.)

## 2. Data model

### Shelf (groups items, e.g. "Educational", "Series")
| Field     | Type     | Notes                                   |
|-----------|----------|-----------------------------------------|
| name      | string   | "Educational", "Series", "Books"…       |
| icon      | string   | emoji, e.g. 📚                           |
| color     | string   | accent colour for the shelf             |
| thumbnail | string?  | image URL; empty → frontend default     |
| order     | number   | manual sort                             |

### Item (an entry on a shelf)
| Field          | Type     | Notes                                                        |
|----------------|----------|--------------------------------------------------------------|
| shelfId        | ObjectId | parent shelf                                                 |
| title          | string   | "React course — Academind"                                   |
| kind           | enum     | video, playlist, course, series, movie, book, task, other    |
| url            | string   | opened in a new tab when the card is clicked                 |
| current        | number   | e.g. 2                                                       |
| total          | number?  | e.g. 10 (optional — some things have no end)                 |
| unit           | string   | videos, episodes, pages, chapters, %, minutes…               |
| position       | string?  | free text bookmark: "S02E05", "41:20", "Chapter 7"           |
| status         | enum     | planned, in_progress, paused, completed, dropped             |
| notes          | string?  |                                                              |
| thumbnail      | string?  | image URL, entered manually for now                          |
| tags           | string[] |                                                              |
| pinned         | boolean  | keep at top                                                  |
| lastActivityAt | date     | updated on every progress change → drives "Continue" order   |

`current` / `total` / `unit` is what makes it generic: 2/10 videos, 5/24 episodes,
120/350 pages, 3/8 subtasks, 40/100 %.

### ProgressLog (phase 2)
`itemId, from, to, at` — one row per progress change; enables history and streaks.

## 3. API (all under `/api`, JWT required except login)

```
POST   /auth/login                 { password } → { token }

GET    /shelves
POST   /shelves
PATCH  /shelves/:id
DELETE /shelves/:id               (always deletes the shelf's items too)

GET    /items?shelfId=&status=&q=
POST   /items
PATCH  /items/:id
DELETE /items/:id
POST   /items/:id/progress         { delta: +1 } or { current: 7 }  → also bumps lastActivityAt
```

## 4. Screens

1. **Home / Continue** — all in-progress items across shelves, most recently touched first,
   pinned on top. This is the "glance" view.
2. **Shelf view** — sidebar of shelves; grid of item cards for the selected one.
3. **Item card** — title, kind icon, progress bar, "2 / 10 videos", position text,
   **+1** button, click anywhere else → opens the link.
4. **Add / edit item** — modal form.
5. **Login** — single password field.

Extras in the MVP: search box, status filter, mark completed (moves to a "Completed" tab),
dark mode.

**Not in the UI for now:** deleting a shelf. The API endpoint exists, but the UI won't offer
it yet; how to handle a shelf's items (move, delete, trash/undo) will be decided later.

## 5. Phases

### Phase 1 — MVP website
- [ ] Scaffold `client` (Vite React TS + Tailwind) and `server` (Express TS)
- [ ] Atlas cluster, DB user, connection string in `server/.env`
- [ ] Mongoose models + CRUD routes + progress endpoint
- [ ] Password login + JWT middleware
- [ ] UI: Home, shelves, cards, add/edit modal, +1, open link
- [ ] Deploy: server → Render, client → Vercel, set env vars & CORS
- [ ] Seed default shelves: Educational, Series, Movies, Books, Tasks

### Phase 2 — "On my home screen"
- [ ] Make it a **PWA** (manifest + service worker). In Chrome/Edge: ⋮ → *Install app*.
      It then gets its own window, a Start-menu entry, a desktop shortcut and can be
      pinned to the taskbar — this covers the "app / shortcut" goal without building a
      native app.
- [ ] Offline cache of the last data, so it opens instantly
- [ ] Drag-and-drop reorder, progress history (ProgressLog), JSON export/import

### Phase 3 — Enhancements
- [ ] Auto-fill details from a link: YouTube Data API (playlist length, thumbnails),
      TMDB (series/movies, episode counts), Open Library (books, page counts)
- [ ] Browser extension: "Add current page" / "+1 on this playlist"
- [ ] Reminders ("you haven't touched X in 2 weeks"), streaks, stats page
- [ ] Optional: Tauri/Electron desktop widget if the PWA window isn't enough

## 6. Setup you'll need to do (accounts)
1. GitHub repo, e.g. `progress-tracker`
2. MongoDB Atlas account → free M0 cluster → DB user → allow network access
   (`0.0.0.0/0`, since Render's free IPs aren't fixed) → copy connection string
3. Render account (connect GitHub) — for the API
4. Vercel account (connect GitHub) — for the frontend

## 7. Environment variables
**server/.env**
```
MONGODB_URI=mongodb+srv://...
JWT_SECRET=<long random string>
APP_PASSWORD_HASH=<bcrypt hash of your password>
CLIENT_ORIGIN=https://<your-app>.vercel.app
PORT=4000
```
**client/.env**
```
VITE_API_URL=https://<your-api>.onrender.com/api
```
