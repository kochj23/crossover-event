# Crossover Event

Find the shared cast and crew between any two movies or TV shows.

Crossover Event is a React single-page app that compares two titles and surfaces
the people they have in common — actors, directors, writers, and crew — using
data from [The Movie Database (TMDB)](https://www.themoviedb.org/). All TMDB
requests are proxied through Firebase Cloud Functions, which cache results in
Firestore so popular comparisons load instantly and can be shared by URL.

## Features

- **Compare two titles** — search for any movie or TV show and see everyone the
  two projects share.
- **Categorized results** — matches are grouped into Cast, Crew, Directors, and
  Writers, each showing the person's role in both projects.
- **Shareable comparisons** — every comparison gets a stable URL
  (`/comparison/:id`) backed by a cached Firestore record, so results can be
  linked and revisited without re-running the query.
- **Recent comparisons** — quick access to recently viewed pairings.
- **Server-side caching** — Cloud Functions cache TMDB media, credits, and
  generated comparisons in Firestore to minimize API calls and speed up repeat
  lookups.
- **API key stays server-side** — the TMDB key lives in the Cloud Functions
  environment and is never exposed to the browser.

## Tech Stack

- **Frontend:** React 19 + Vite, React Router, Tailwind CSS, lucide-react icons
- **Backend:** Firebase Cloud Functions (Node 20), Firestore for caching
- **Data source:** TMDB API (movie `/credits`, TV `/aggregate_credits`)
- **Testing:** Vitest + Testing Library (frontend), Vitest (functions)

## Project Structure

```
.
├── src/
│   ├── components/      # SearchPanel, ResultsPanel, FilmStrip, ShareButton, ...
│   ├── pages/           # HomePage, ComparisonView (/comparison/:id)
│   ├── services/        # cloudFunctions, firebase, recentComparisons
│   ├── utils/           # compareCredits — shared-credit comparison logic
│   └── __tests__/       # Vitest component/util/service tests
├── functions/           # Firebase Cloud Functions (TMDB proxy + caching)
│   ├── index.js
│   ├── utils/compareLogic.js
│   └── __tests__/
├── requirements/        # Development plan, mockups, and style guides
├── firebase.json        # Hosting + Functions config
└── vite.config.js
```

## Getting Started

### Prerequisites

- Node.js 20+
- A [TMDB API key](https://www.themoviedb.org/settings/api)
- [Firebase CLI](https://firebase.google.com/docs/cli) (for the backend / emulator)

### Install

```bash
# Frontend
npm install

# Cloud Functions
cd functions && npm install && cd ..
```

### Configure environment

Copy the example env file and point the frontend at your Cloud Functions URL:

```bash
cp .env.example .env
```

```bash
# .env — for local development against the Firebase emulator
VITE_FUNCTIONS_URL=http://127.0.0.1:5001/crossover-event/us-central1
```

The TMDB API key is configured in the Cloud Functions environment (Firebase
secrets), not in the frontend.

### Run locally

```bash
# Start the Cloud Functions emulator (from functions/ or via firebase)
firebase emulators:start --only functions

# In another terminal, start the Vite dev server
npm run dev
```

## Testing

Frontend (Vitest + Testing Library):

```bash
npm test              # run once
npm run test:watch    # watch mode
npm run test:coverage # with coverage
```

Cloud Functions (Vitest):

```bash
cd functions
npm test
```

## Building & Deploying

```bash
npm run build         # produce the production build in dist/
firebase deploy       # deploy hosting + functions
```

## How It Works

1. The user selects two projects in the search panel.
2. The frontend calls the `compareProjects` Cloud Function.
3. The function checks Firestore for an existing comparison; if none exists it
   fetches (and caches) each project's media details and credits from TMDB,
   runs the shared-credit comparison, stores the result under a UUID, and
   returns it.
4. The app routes to `/comparison/:id`, where the cached result can be viewed
   and shared.

TV shows use TMDB's `/aggregate_credits` endpoint (rather than `/credits`) so
that recurring cast and crew across seasons are captured.

## License

Released under the [ISC License](LICENSE).
