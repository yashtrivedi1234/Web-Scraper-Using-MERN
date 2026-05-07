# HN Reader — MERN Stack Mini App

A small full-stack application that scrapes the top 10 stories from
[Hacker News](https://news.ycombinator.com), exposes them through a REST API,
and renders them in a React frontend with user authentication and per-user
bookmarks.

## Stack

- **MongoDB** — story and user persistence (Mongoose)
- **Express** — REST API
- **React** (Vite) — frontend SPA
- **Node.js** — runtime, plus `axios` + `cheerio` for the scraper
- **JWT** — stateless auth with bcrypt-hashed passwords
- **node-cron** — periodic re-scraping

## Repository layout

```
op/
├── backend/
│   ├── src/
│   │   ├── config/         # Mongo connection
│   │   ├── controllers/    # Auth and story controllers
│   │   ├── middleware/     # auth, optionalAuth, errorHandler
│   │   ├── models/         # User, Story (Mongoose)
│   │   ├── routes/         # /api/auth, /api/stories
│   │   ├── services/       # HN scraper
│   │   ├── scripts/        # one-off scrape runner
│   │   ├── app.js          # Express app factory
│   │   └── server.js       # entrypoint (DB + cron + listen)
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/            # axios client + endpoint wrappers
│   │   ├── components/     # Navbar, StoryItem, ProtectedRoute
│   │   ├── context/        # AuthContext (React Context API)
│   │   ├── pages/          # Stories, Bookmarks, Login, Register
│   │   ├── App.jsx         # routes
│   │   └── main.jsx        # entry
│   ├── .env.example
│   └── package.json
└── README.md
```

## Prerequisites

- Node.js 18+
- MongoDB running locally (or a MongoDB Atlas connection string)

## Environment variables

Copy each `.env.example` to `.env` and fill in values.

### `backend/.env`

| Variable             | Description                                         | Example                                  |
| -------------------- | --------------------------------------------------- | ---------------------------------------- |
| `PORT`               | API port                                            | `5000`                                   |
| `MONGO_URI`          | MongoDB connection string                           | `mongodb://127.0.0.1:27017/hn_scraper`   |
| `JWT_SECRET`         | Secret for signing JWTs                             | (a long random string)                   |
| `JWT_EXPIRES_IN`     | JWT expiry                                          | `7d`                                     |
| `SCRAPER_URL`        | Source URL                                          | `https://news.ycombinator.com`           |
| `SCRAPER_TOP_LIMIT`  | Number of top stories to scrape                     | `10`                                     |
| `SCRAPER_CRON`       | Cron expression for periodic scraping (or empty)    | `*/30 * * * *`                           |
| `FRONTEND_URL`       | Public frontend URL (used as CORS fallback)          | `http://localhost:5173`                  |
| `CORS_ORIGIN`        | Allowed CORS origin(s), comma-separated. Overrides `FRONTEND_URL` for CORS if set. | `http://localhost:5173,https://hn-reader.vercel.app` |

### `frontend/.env`

| Variable             | Description                | Example                       |
| -------------------- | -------------------------- | ----------------------------- |
| `VITE_BACKEND_URL`   | Backend base URL (no `/api`) | `http://localhost:5000`     |

## Running locally

Open two terminals.

### 1. Backend

```bash
cd backend
cp .env.example .env   # (Windows: copy .env.example .env) — then edit values
npm install
npm run dev            # starts on http://localhost:5000
```

On startup the server connects to Mongo, runs an initial scrape, and (if
`SCRAPER_CRON` is set) schedules recurring scrapes.

You can also run a one-off scrape without starting the server:

```bash
npm run scrape
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev            # starts on http://localhost:5173
```

Open <http://localhost:5173>, register an account, and start bookmarking.

## API reference

Base URL: `http://localhost:5000/api`

### Auth

| Method | Path             | Auth | Body                                     | Description           |
| ------ | ---------------- | ---- | ---------------------------------------- | --------------------- |
| POST   | `/auth/register` | —    | `{ username, email, password }`          | Create account, returns JWT |
| POST   | `/auth/login`    | —    | `{ email, password }`                    | Returns JWT           |
| GET    | `/auth/me`       | ✅    | —                                        | Current user          |

### Stories

| Method | Path                            | Auth     | Description                                    |
| ------ | ------------------------------- | -------- | ---------------------------------------------- |
| GET    | `/stories?page=1&limit=10`      | optional | All stories sorted by points desc (paginated). When authenticated, each story includes `isBookmarked`. |
| GET    | `/stories/:id`                  | optional | Single story by Mongo `_id`                    |
| POST   | `/stories/:id/bookmark`         | ✅        | Toggle bookmark for the current user           |
| GET    | `/stories/bookmarks`            | ✅        | Current user's bookmarked stories              |
| POST   | `/stories/refresh`              | —        | Re-scrape on demand. Body: `{ url?, limit? }`. URL must be on `news.ycombinator.com`. Falls back to `SCRAPER_URL` env. |

Send the JWT as `Authorization: Bearer <token>`.

### Health

`GET /health` → `{ status: "ok", uptime: <seconds> }`

## Frontend features

- **Story list** — title, points, author, posted time, comments count
- **Authentication** — Login & Register pages, JWT stored in `localStorage`
- **Bookmark toggle** — optimistic UI, persisted via the API
- **Protected `/bookmarks` page** — accessible only when logged in
- **Auth state** — managed via React Context API (`AuthContext`)
- **Pagination** — `?page=N&limit=10` driven from the UI

## Notes & decisions

- The scraper parses HN's HTML with `cheerio`. We picked HTML scraping over the
  Firebase API because the assignment explicitly asks to scrape the page.
- Stories are upserted by `hnId` so re-scraping refreshes points/comments
  without creating duplicates.
- `optionalAuth` middleware lets `/api/stories` annotate each story with
  `isBookmarked` when a token is present, while still working for guests.
- CORS origin is configurable via `CORS_ORIGIN` for production deployments.
