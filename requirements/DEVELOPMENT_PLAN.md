# Crossover Event - Development Plan

## Project Overview
A production-ready React application that finds shared cast and crew between two movies or TV shows using the TMDB API, deployed on Google Firebase Hosting.

---

## Phase 1: Project Setup & Configuration

### 1.1 Initialize Vite React Project
- **Task:** Create new Vite React project
- **Commands:**
  ```bash
  npm create vite@latest . -- --template react
  npm install
  ```
- **Deliverable:** Project boilerplate ready for development

### 1.2 Install Dependencies
- **Core Dependencies:**
  - `tailwindcss` - Styling framework
  - `lucide-react` - Icon library
  - `axios` - HTTP client for API calls

- **Dev Dependencies:**
  - Tailwind CSS build tools
  - PostCSS for Tailwind processing

- **Commands:**
  ```bash
  npm install -D tailwindcss postcss autoprefixer
  npm install lucide-react axios
  npx tailwindcss init -p
  ```

### 1.3 Configure Tailwind CSS
- **Tasks:**
  - Set up `tailwind.config.js` with:
    - Dark mode enabled
    - Slate color palette as default
    - Blue/Purple gradient accent colors
  - Create `index.css` with Tailwind directives
  - Configure PostCSS

### 1.4 Set Up Environment Variables
- **Create `.env` file structure:**
  - `VITE_API_BASE_URL=https://api.themoviedb.org/3`
  - `VITE_API_VERSION=3`
- **Note:** API key is managed in localStorage, not .env

---

## Phase 2: API Integration & Utilities

### 2.1 TMDB API Service Layer
- **Create `src/services/tmdbApi.js`**
  - Initialize Axios instance with base URL
  - Create API functions:
    - `searchMedia(query)` - Search for movie/TV show
    - `getMediaDetails(mediaId, mediaType)` - Get media details
    - `getMediaCredits(mediaId, mediaType)` - Get credits (handles movie vs TV logic)

- **Critical Logic:** TV shows use `/aggregate_credits` instead of `/credits`

### 2.2 Demo Mode Mock Data
- **Create `src/data/demoData.js`**
  - Mock TMDB responses for "Lost" vs "The Leftovers"
  - Include cast, crew, directors, and writers
  - Ensure proper structure matches real API responses

### 2.3 Comparison Logic Utility
- **Create `src/utils/compareCredits.js`**
  - Function to compare two credit lists by TMDB `id`
  - Categorize results into: Writers, Directors, Cast, Crew
  - Return shared people with their roles in both projects
  - Example format:
    ```javascript
    {
      id: 123,
      name: "Person Name",
      category: "cast", // "cast" | "crew" | "directors" | "writers"
      roleA: "Character A",
      roleB: "Character B",
      imageUrl: "..."
    }
    ```

---

## Phase 3: Core Features Implementation

### 3.1 Cloud Functions Setup (Firebase Backend)
- **Location:** `functions/` folder in project root
- **Functions to implement:**
  - `searchMedia(query, type)` - Proxy TMDB search endpoint
  - `getMediaCredits(mediaId, type)` - Proxy TMDB credits/aggregate_credits endpoint
  - `getMediaDetails(mediaId, type)` - Proxy TMDB media details endpoint
  - `compareProjects(projectAId, projectBId)` - Generate comparison and cache results
  - `getComparison(comparisonId)` - Retrieve cached comparison by UUID

- **Caching Strategy (Firestore):**
  - Each function checks Firestore cache before calling TMDB
  - Cache structure:
    ```javascript
    // Media cache collection: 'media_cache'
    {
      id: "movie_550", // "{type}_{tmdbId}"
      type: "movie" | "tv",
      tmdbId: 550,
      data: { /* full TMDB response */ },
      credits: { /* cast/crew data */ },
      cachedAt: timestamp,
      // No TTL - cache forever
    }

    // Comparisons collection: 'comparisons'
    {
      id: "uuid-here",
      projectA: { id: "tv_1399", title: "Breaking Bad" },
      projectB: { id: "tv_4048", title: "The Sopranos" },
      results: {
        cast: [ /* shared cast */ ],
        crew: [ /* shared crew */ ],
        directors: [ /* shared directors */ ],
        writers: [ /* shared writers */ ]
      },
      shareUrl: "https://app.com/comparison/uuid-here",
      createdAt: timestamp,
      viewCount: 42,
      expiresAt: null // Optional: expires after 1 year
    }
    ```

- **Setup:**
  - Initialize Firebase Functions: `firebase init functions`
  - Store TMDB API key in Firebase Secrets Manager
  - Configure Firestore access in functions
  - Deploy with: `firebase deploy --only functions`

- **Note:** No API key management component needed in frontend; all requests proxied through functions

### 3.2 Search Component
- **File:** `src/components/SearchPanel.jsx`
- **Features:**
  - Two input fields (Project A and Project B)
  - Search on input change (debounced)
  - Dropdown to select from search results
  - Display selected media with poster image
  - Loading indicators during search
  - Clear selection button

### 3.3 Results Component
- **File:** `src/components/ResultsPanel.jsx`
- **Features:**
  - Display shared cast/crew in categories:
    - Writers
    - Directors
    - Cast
    - Crew
  - For each person, show:
    - Their name
    - Role/character in Project A
    - Role/character in Project B
    - Profile image (if available)
  - Sort alphabetically within each category
  - "No matches found" message if empty

### 3.4 Comparison Sharing & UUID Routes
- **File:** `src/pages/ComparisonView.jsx`
- **Features:**
  - Route: `/comparison/:comparisonId`
  - Load cached comparison from Firestore by UUID
  - Display shared comparison results immediately (no search needed)
  - Show "Share this comparison" button with copy-to-clipboard
  - Track view count (optional analytics)
  - Show projects that were compared (posters, titles)

- **Share Button Functionality:**
  - Copy URL: `https://crossover-event.web.app/comparison/{uuid}`
  - Share text: "Check out the shared cast & crew between Lost and The Leftovers!"
  - Social share options (optional)

- **Route Handling:**
  - App router should accept `/comparison/:id` parameter
  - Fallback: If comparison not found, show "Comparison not found" message

### 3.5 Comparison Generation Flow
- **When user clicks "Compare":**
  1. Frontend calls Cloud Function `compareProjects(projectA, projectB)`
  2. Function checks Firestore for existing comparison with same projects
  3. If exists, return cached UUID
  4. If not, generate new UUID
  5. Fetch/cache media data for both projects
  6. Fetch/cache credits for both projects
  7. Run comparison logic
  8. Save comparison to Firestore
  9. Return UUID and results
  10. Frontend redirects to `/comparison/{uuid}`

### 3.6 Loading & Error Handling
- **Create `src/components/LoadingSpinner.jsx`**
  - Centered spinner component during API calls

- **Error States & Messages:**

#### Search Input Errors
- **No Results Found**
  - User types: "xyzabc123gibberish"
  - TMDB returns empty array
  - Show message: "No results found. Try searching for a different title."
  - Keep search input focused, allow retry

- **Network Error During Search**
  - Connection timeout, TMDB API down, etc.
  - Show message: "Unable to search at the moment. Please try again later."
  - Show retry button
  - Don't block other input

#### Comparison Errors
- **One or Both Projects Not Found**
  - User selected media that no longer exists in TMDB
  - Show message: "One or both projects could not be found. Please try selecting different titles."
  - Allow user to clear and search again

- **No Shared Cast/Crew**
  - Search succeeds, but no shared people
  - Show message: "No shared cast or crew found between these two projects."
  - Display the two projects side-by-side so user knows search worked
  - Suggest trying different projects

- **Cloud Function Error**
  - Function fails, returns 500 error
  - Show generic message: "Something went wrong while comparing. Please try again."
  - Log error in console (don't show technical details)
  - Provide retry button

- **Firestore Error**
  - Can't save comparison (quota exceeded, network down)
  - Show message: "Unable to save this comparison. Results are still displayed, but sharing may not work."
  - Continue showing results
  - Offer retry option

#### Shareable Link Errors
- **Comparison UUID Not Found**
  - User visits `/comparison/invalid-uuid`
  - Route: `/comparison/:id`
  - Show message: "This comparison no longer exists or the link is invalid."
  - Provide link back to home page to create new comparison

- **Expired Comparison** (optional if using 1-year TTL)
  - Comparison older than 1 year
  - Show message: "This comparison has expired. Create a new one!"
  - Link back to home

#### Error Component: `src/components/ErrorMessage.jsx`
- **Props:**
  - `message: string` - User-friendly message
  - `onRetry?: function` - Optional retry callback
  - `onDismiss?: function` - Optional dismiss callback
  - `type: 'error' | 'warning' | 'info'` - Severity level

- **Styling (Cinematic Warmth):**
  - Background: Rust color (#a85230) with 10% opacity
  - Border: 1px solid #a85230
  - Text: Warm (#fef3c7)
  - Icon: Warning/error icon from Lucide
  - Padding: 16px
  - Border radius: 4px
  - Optional retry button in gold

- **Placement:**
  - Search section: Below search inputs, above buttons
  - Results section: Above results grid
  - Shareable page: Center of page if no results
  - Toast/modal: For critical errors (connection lost)

#### Error State Examples

**Example 1: No Search Results**
```
┌─────────────────────────────────────┐
│ ⚠ No results found                  │
│ Try searching for a different title │
│                                     │
│           [Try Again]               │
└─────────────────────────────────────┘
```

**Example 2: Comparison Failed**
```
┌─────────────────────────────────────┐
│ ✗ Something went wrong while        │
│   comparing. Please try again.      │
│                                     │
│  [Retry]  [Back to Search]          │
└─────────────────────────────────────┘
```

**Example 3: Shareable Link Not Found**
```
┌─────────────────────────────────────┐
│ ⓘ This comparison no longer exists  │
│ or the link is invalid.             │
│                                     │
│ [Create New Comparison]             │
└─────────────────────────────────────┘
```

#### Error Logging & Monitoring
- Log all errors to console in development
- Optional: Send to error tracking service (Sentry) in production
- Don't expose technical details to user (no stack traces, no API errors)
- Keep error messages simple, actionable, warm

---

## Phase 4: User Interface & Styling

### 4.1 Main App Layout
- **File:** `src/App.jsx`
- **Structure:**
  1. Header with title "Crossover Event" and branding
  2. API Key Manager section (collapsible/always visible)
  3. Search Panel (two-column layout)
  4. Results Panel (below search)
  5. Footer with attribution

### 4.2 Styling Requirements
- **Dark Mode Theme:**
  - Background: Slate-900 (`bg-slate-900`)
  - Secondary: Slate-800 (`bg-slate-800`)
  - Text: Slate-50 (`text-slate-50`)
  - Accents: Blue/Purple gradients

- **Component Styling:**
  - Search inputs: Slate-700 with focus states
  - Buttons: Blue/Purple gradients
  - Cards: Slate-800 with subtle borders
  - Hover states: Bright slate-700 backgrounds

### 4.3 Responsive Design
- **Breakpoints:**
  - Mobile: Single column layout
  - Tablet: Two columns for search inputs
  - Desktop: Full layout with poster images

### 4.4 Image Display
- **Poster Images:**
  - Use TMDB image CDN: `https://image.tmdb.org/t/p/w342{poster_path}`
  - Fallback: Placeholder image if not available
  - Profile Images: `https://image.tmdb.org/t/p/w185{profile_path}`

---

## Phase 5: Firebase Configuration & Deployment

### 5.1 Firebase Project Setup
- **Tasks:**
  - Create Firebase project in Google Console
  - Enable Hosting service
  - Initialize Firebase CLI locally

### 5.2 Firebase Configuration Files
- **Create `firebase.json`:**
  ```json
  {
    "hosting": {
      "public": "dist",
      "ignore": [
        "firebase.json",
        "**/.*",
        "**/node_modules/**"
      ],
      "rewrites": [
        {
          "source": "**",
          "destination": "/index.html"
        }
      ]
    }
  }
  ```

### 5.3 Build Configuration
- **Vite config:**
  - Ensure production build outputs to `dist` folder
  - Configure for SPA (single page app)
  - Optimize bundle size

---

## Phase 6: Documentation & Deployment Guide

### 6.1 Create Deployment Guide
- **File:** `DEPLOYMENT_GUIDE.md`
- **Contents:**
  1. Prerequisites (Node.js, npm, Firebase CLI)
  2. Local development setup
  3. Getting TMDB API key
  4. Firebase project setup
  5. Building the project (`npm run build`)
  6. Deploying to Firebase (`firebase deploy`)
  7. Troubleshooting common issues

### 6.2 README
- **File:** `README.md`
- **Contents:**
  - Project overview
  - Features
  - Tech stack
  - Local development instructions
  - Deployment link (once live)

---

## File Structure

```
crossover_event/
├── src/
│   ├── components/
│   │   ├── SearchPanel.jsx
│   │   ├── ResultsPanel.jsx
│   │   ├── LoadingSpinner.jsx
│   │   ├── Header.jsx
│   │   └── ShareButton.jsx
│   ├── pages/
│   │   ├── HomePage.jsx (main search page)
│   │   └── ComparisonView.jsx (shareable comparison page)
│   ├── services/
│   │   ├── firebase.js (Firebase init & config)
│   │   ├── cloudFunctions.js (Call Cloud Functions)
│   │   └── firestoreCache.js (Cache utilities)
│   ├── utils/
│   │   └── compareCredits.js
│   ├── App.jsx (Router setup)
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── functions/
│   ├── index.js (main entry point)
│   ├── searchMedia.js
│   ├── getMediaCredits.js
│   ├── getMediaDetails.js
│   ├── compareProjects.js
│   ├── getComparison.js
│   ├── utils/
│   │   ├── tmdbClient.js
│   │   ├── firestoreCache.js
│   │   └── compareLogic.js
│   ├── package.json
│   └── .env.local (TMDB_API_KEY stored here)
├── public/
│   └── (static assets)
├── requirements/
│   ├── DEVELOPMENT_PLAN.md
│   ├── STYLEGUIDE_PROPOSAL_3.md
│   └── mockup_3_cinematic_warmth.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── package.json
├── firebase.json
├── firebaserc
├── .env (Vite config)
├── .gitignore
├── DEPLOYMENT_GUIDE.md
└── README.md
```

---

## Implementation Order

### Week 1 (Setup Phase)
1. Initialize Vite React project
2. Install and configure Tailwind CSS
3. Create project structure and folders
4. Set up TMDB API service layer

### Week 2 (Core Features)
1. Build API key manager component
2. Implement search functionality
3. Create demo mode with mock data
4. Build comparison logic

### Week 3 (UI & Polish)
1. Create results display component
2. Style all components with Tailwind
3. Implement loading and error states
4. Add responsive design

### Week 4 (Deployment)
1. Configure Firebase
2. Create firebase.json
3. Build and test production build
4. Write deployment guide
5. Deploy to Firebase Hosting

---

## Key Considerations

### Performance
- Debounce search inputs to avoid excessive API calls
- Cache search results in state to avoid re-fetching
- Lazy load images using native browser loading
- Optimize Tailwind CSS output for production

### API Limits
- TMDB API has rate limits (40 requests/10 seconds for free tier)
- Implement error handling for rate limit responses
- Consider implementing request queuing for large searches

### Data Accuracy
- TMDB data quality varies; always have fallbacks
- Handle missing poster/profile images gracefully
- Display API attribution (TMDB requirement)

### Security

#### CHOSEN APPROACH: Firebase Cloud Functions (Option B)
To securely handle the TMDB API key without exposing it in the client:

**Architecture:**
1. Store TMDB API key in Firebase Environment Variables (secure, not accessible from client)
2. Create serverless Cloud Functions that proxy TMDB API requests
3. Frontend calls Cloud Functions instead of calling TMDB directly
4. Cloud Functions validate requests and call TMDB securely

**Benefits:**
- ✅ API key never exposed to client
- ✅ Integrated with Firebase Hosting (same domain, no CORS issues)
- ✅ Automatic scaling and security
- ✅ Easy rate limiting and monitoring
- ✅ Production-grade security

**Implementation Details:**

Cloud Functions to create:
- `searchMedia(query, type)` - Search for movies/TV shows
- `getMediaCredits(mediaId, type)` - Get credits/aggregate_credits
- `getMediaDetails(mediaId, type)` - Get media information

Each function will:
1. Accept request from frontend
2. Validate input parameters
3. Add TMDB API key from environment variable
4. Call TMDB API
5. Return response to frontend
6. Include error handling and rate limit checks

**Frontend Changes:**
- Remove direct TMDB API calls
- Replace with Cloud Function calls
- No need for user to enter API key
- Cleaner UX without API key management component

---

## Firestore Database Schema

### Collection: `media_cache`
**Purpose:** Cache all media lookups (movies/TV shows) to avoid repeated TMDB calls

**Document Structure:**
```javascript
{
  id: "tv_1399",  // document ID: "{type}_{tmdbId}"

  // Media info
  type: "tv",  // "movie" | "tv"
  tmdbId: 1399,
  title: "Breaking Bad",
  posterPath: "/ggFHVNu6YYI5L9pIZDxRa5DY40O.jpg",
  backdropPath: "/...",
  overview: "A high school chemistry teacher...",
  releaseDate: "2008-01-20",
  voteAverage: 9.5,

  // For TV shows
  numberOfSeasons: 5,
  numberOfEpisodes: 62,

  // For Movies
  runtime: 148,

  // Metadata
  cachedAt: Timestamp,
  expiresAt: null,  // Cache forever
}
```

### Collection: `media_credits_cache`
**Purpose:** Cache credits/aggregate_credits to avoid repeated TMDB calls

**Document Structure:**
```javascript
{
  id: "tv_1399_credits",  // document ID: "{type}_{tmdbId}_credits"

  tmdbId: 1399,
  type: "tv",

  cast: [
    {
      id: 84497,
      name: "Bryan Cranston",
      character: "Walter White",
      profilePath: "/...",
      order: 0,
    },
    // ... more cast
  ],

  crew: [
    {
      id: 84488,
      name: "Vince Gilligan",
      job: "Creator",
      department: "Writing",
      profilePath: "/...",
    },
    // ... more crew
  ],

  cachedAt: Timestamp,
  expiresAt: null,
}
```

### Collection: `comparisons`
**Purpose:** Store shareable comparison results

**Document Structure:**
```javascript
{
  id: "a1b2c3d4-e5f6-47g8-h9i0-j1k2l3m4n5o6",  // UUID v4

  // Project references
  projectA: {
    tmdbId: 1399,
    type: "tv",
    title: "Breaking Bad",
    posterPath: "/ggFHVNu6YYI5L9pIZDxRa5DY40O.jpg",
  },
  projectB: {
    tmdbId: 60573,
    type: "tv",
    title: "Better Call Saul",
    posterPath: "/...",
  },

  // Comparison results (cached)
  results: {
    cast: [
      {
        id: 84497,
        name: "Bob Odenkirk",
        roleA: "Jimmy McGill",
        roleB: "Gene Takavic",
        profilePath: "/...",
      },
      // ... more shared cast
    ],
    crew: [
      {
        id: 84488,
        name: "Vince Gilligan",
        roleA: "Creator",
        roleB: "Executive Producer",
      },
      // ... more shared crew
    ],
    directors: [ /* shared directors */ ],
    writers: [ /* shared writers */ ],
  },

  // Sharing & analytics
  shareUrl: "https://crossover-event.web.app/comparison/a1b2c3d4-e5f6-47g8-h9i0-j1k2l3m4n5o6",

  // Metadata
  createdAt: Timestamp,
  viewCount: 42,

  // Optional: Cleanup old comparisons after 1 year
  expiresAt: Timestamp (createdAt + 1 year),

  // For searching/deduplication
  projectAB_hash: "1399_60573",  // For quick lookup of duplicate comparisons
}
```

### Firestore Rules (Security)
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow anyone to read cache collections
    match /media_cache/{document=**} {
      allow read;
    }

    match /media_credits_cache/{document=**} {
      allow read;
    }

    // Allow anyone to read comparisons
    match /comparisons/{document=**} {
      allow read;
      // Cloud Functions write (via admin SDK)
    }
  }
}
```

---

## Cloud Functions Caching Logic

### pseudocode: searchMedia()
```
function searchMedia(query, type) {
  // 1. Call TMDB API to search
  const results = await tmdbApi.search(query, type)

  // 2. For each result, check if in media_cache
  for each result {
    const cacheKey = `${result.type}_${result.id}`
    const cached = await firestore.collection('media_cache').doc(cacheKey).get()

    if (!cached.exists) {
      // 3. If not cached, get full details and cache
      const details = await tmdbApi.getDetails(result.id, result.type)
      await firestore.collection('media_cache').doc(cacheKey).set(details)
    }
  }

  return results
}
```

### pseudocode: compareProjects()
```
function compareProjects(projectA, projectB) {
  // 1. Check for existing comparison
  const hash = sortAndHash(projectA, projectB)
  const existing = await firestore
    .collection('comparisons')
    .where('projectAB_hash', '==', hash)
    .limit(1)
    .get()

  if (existing.docs.length > 0) {
    return existing.docs[0].data() // Return cached
  }

  // 2. Get/cache media data for both projects
  const dataA = await getOrCacheMedia(projectA)
  const dataB = await getOrCacheMedia(projectB)

  // 3. Get/cache credits for both projects
  const creditsA = await getOrCacheCredits(projectA)
  const creditsB = await getOrCacheCredits(projectB)

  // 4. Run comparison logic
  const results = compareCredits(creditsA, creditsB)

  // 5. Generate UUID and save comparison
  const comparisonId = uuid.v4()
  await firestore.collection('comparisons').doc(comparisonId).set({
    id: comparisonId,
    projectA: dataA,
    projectB: dataB,
    results: results,
    createdAt: now(),
    viewCount: 0,
    projectAB_hash: hash,
  })

  return { id: comparisonId, results: results }
}
```

---

---

## Testing Strategy

### Testing Tools & Setup
- **Framework:** Vitest (bundled with Vite)
- **Component Testing:** React Testing Library
- **Coverage Goal:** ≥80% for all testable components
- **Test Files Location:** `src/__tests__/` (mirror src structure)

### Test Setup
```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
```

**vitest.config.js:**
```javascript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/__tests__/setup.js',
  },
})
```

### Unit Tests by Component

#### 1. **compareCredits.js** (Utility)
- **File:** `src/__tests__/utils/compareCredits.test.js`
- **Tests:**
  ```javascript
  describe('compareCredits', () => {
    test('should return empty arrays if no shared people', () => {
      const creditsA = { cast: [{ id: 1, name: 'Person A' }] }
      const creditsB = { cast: [{ id: 2, name: 'Person B' }] }
      const result = compareCredits(creditsA, creditsB)
      expect(result.cast).toEqual([])
    })

    test('should find shared cast members by ID', () => {
      const creditsA = { cast: [{ id: 1, name: 'Actor', character: 'Role A' }] }
      const creditsB = { cast: [{ id: 1, name: 'Actor', character: 'Role B' }] }
      const result = compareCredits(creditsA, creditsB)
      expect(result.cast).toHaveLength(1)
      expect(result.cast[0].roleA).toBe('Role A')
      expect(result.cast[0].roleB).toBe('Role B')
    })

    test('should categorize crew into directors and writers', () => {
      const creditsA = {
        crew: [
          { id: 1, name: 'Director', job: 'Director', department: 'Directing' },
          { id: 2, name: 'Writer', job: 'Writer', department: 'Writing' },
        ]
      }
      const creditsB = {
        crew: [
          { id: 1, name: 'Director', job: 'Director', department: 'Directing' },
          { id: 2, name: 'Writer', job: 'Writer', department: 'Writing' },
        ]
      }
      const result = compareCredits(creditsA, creditsB)
      expect(result.directors).toHaveLength(1)
      expect(result.writers).toHaveLength(1)
    })

    test('should handle missing crew/cast gracefully', () => {
      const creditsA = { cast: [] }
      const creditsB = { cast: [] }
      const result = compareCredits(creditsA, creditsB)
      expect(result).toEqual({
        cast: [],
        crew: [],
        directors: [],
        writers: [],
      })
    })

    test('should sort results alphabetically by name', () => {
      const creditsA = {
        cast: [
          { id: 1, name: 'Zoe', character: 'Role A' },
          { id: 2, name: 'Alice', character: 'Role A' },
        ]
      }
      const creditsB = {
        cast: [
          { id: 1, name: 'Zoe', character: 'Role B' },
          { id: 2, name: 'Alice', character: 'Role B' },
        ]
      }
      const result = compareCredits(creditsA, creditsB)
      expect(result.cast[0].name).toBe('Alice')
      expect(result.cast[1].name).toBe('Zoe')
    })
  })
  ```

#### 2. **LoadingSpinner.jsx** (Component)
- **File:** `src/__tests__/components/LoadingSpinner.test.js`
- **Tests:**
  ```javascript
  describe('LoadingSpinner', () => {
    test('should render spinner element', () => {
      const { container } = render(<LoadingSpinner />)
      expect(container.querySelector('[class*="spinner"]')).toBeInTheDocument()
    })

    test('should apply correct styling classes', () => {
      const { container } = render(<LoadingSpinner />)
      const spinner = container.querySelector('[class*="spinner"]')
      expect(spinner).toHaveClass('loading-spinner')
    })

    test('should render without crashing', () => {
      expect(() => render(<LoadingSpinner />)).not.toThrow()
    })
  })
  ```

#### 3. **ErrorMessage.jsx** (Component)
- **File:** `src/__tests__/components/ErrorMessage.test.js`
- **Tests:**
  ```javascript
  describe('ErrorMessage', () => {
    test('should display error message text', () => {
      const { getByText } = render(
        <ErrorMessage message="Test error message" />
      )
      expect(getByText('Test error message')).toBeInTheDocument()
    })

    test('should call onRetry when retry button clicked', () => {
      const mockRetry = vi.fn()
      const { getByRole } = render(
        <ErrorMessage message="Error" onRetry={mockRetry} />
      )
      fireEvent.click(getByRole('button', { name: /retry/i }))
      expect(mockRetry).toHaveBeenCalled()
    })

    test('should call onDismiss when dismiss button clicked', () => {
      const mockDismiss = vi.fn()
      const { getByRole } = render(
        <ErrorMessage message="Error" onDismiss={mockDismiss} />
      )
      fireEvent.click(getByRole('button', { name: /dismiss/i }))
      expect(mockDismiss).toHaveBeenCalled()
    })

    test('should render with correct type styling', () => {
      const { container } = render(
        <ErrorMessage message="Error" type="error" />
      )
      expect(container.querySelector('.error-message')).toHaveClass('type-error')
    })

    test('should not show retry button if onRetry not provided', () => {
      const { queryByRole } = render(
        <ErrorMessage message="Error" />
      )
      expect(queryByRole('button', { name: /retry/i })).not.toBeInTheDocument()
    })
  })
  ```

#### 4. **SearchPanel.jsx** (Component)
- **File:** `src/__tests__/components/SearchPanel.test.js`
- **Tests:**
  ```javascript
  describe('SearchPanel', () => {
    test('should render two search input fields', () => {
      const { getAllByPlaceholderText } = render(
        <SearchPanel onSearch={vi.fn()} />
      )
      const inputs = getAllByPlaceholderText(/search/i)
      expect(inputs).toHaveLength(2)
    })

    test('should update input values when user types', () => {
      const { getAllByPlaceholderText } = render(
        <SearchPanel onSearch={vi.fn()} />
      )
      const inputs = getAllByPlaceholderText(/search/i)
      fireEvent.change(inputs[0], { target: { value: 'Breaking Bad' } })
      expect(inputs[0].value).toBe('Breaking Bad')
    })

    test('should call onSearch when Compare button clicked', () => {
      const mockSearch = vi.fn()
      const { getByRole, getAllByPlaceholderText } = render(
        <SearchPanel onSearch={mockSearch} />
      )
      const inputs = getAllByPlaceholderText(/search/i)
      fireEvent.change(inputs[0], { target: { value: 'Show A' } })
      fireEvent.change(inputs[1], { target: { value: 'Show B' } })
      fireEvent.click(getByRole('button', { name: /compare/i }))
      expect(mockSearch).toHaveBeenCalledWith('Show A', 'Show B')
    })

    test('should disable Compare button if either input is empty', () => {
      const { getByRole } = render(
        <SearchPanel onSearch={vi.fn()} />
      )
      const compareBtn = getByRole('button', { name: /compare/i })
      expect(compareBtn).toBeDisabled()
    })

    test('should clear inputs when Clear button clicked', () => {
      const { getByRole, getAllByPlaceholderText } = render(
        <SearchPanel onSearch={vi.fn()} />
      )
      const inputs = getAllByPlaceholderText(/search/i)
      fireEvent.change(inputs[0], { target: { value: 'Text' } })
      fireEvent.click(getByRole('button', { name: /clear/i }))
      expect(inputs[0].value).toBe('')
    })
  })
  ```

#### 5. **ResultsPanel.jsx** (Component)
- **File:** `src/__tests__/components/ResultsPanel.test.js`
- **Tests:**
  ```javascript
  describe('ResultsPanel', () => {
    const mockResults = {
      cast: [
        { id: 1, name: 'Actor', roleA: 'Role A', roleB: 'Role B' }
      ],
      crew: [],
      directors: [],
      writers: [],
    }

    test('should render results categories', () => {
      const { getByText } = render(<ResultsPanel results={mockResults} />)
      expect(getByText('Cast')).toBeInTheDocument()
    })

    test('should display cast members', () => {
      const { getByText } = render(<ResultsPanel results={mockResults} />)
      expect(getByText('Actor')).toBeInTheDocument()
      expect(getByText(/Role A/)).toBeInTheDocument()
      expect(getByText(/Role B/)).toBeInTheDocument()
    })

    test('should show "No matches" when all categories empty', () => {
      const emptyResults = { cast: [], crew: [], directors: [], writers: [] }
      const { getByText } = render(<ResultsPanel results={emptyResults} />)
      expect(getByText(/no shared cast/i)).toBeInTheDocument()
    })

    test('should render correct badge for category', () => {
      const { container } = render(<ResultsPanel results={mockResults} />)
      expect(container.querySelector('.badge.cast')).toBeInTheDocument()
    })

    test('should sort results alphabetically', () => {
      const results = {
        cast: [
          { id: 2, name: 'Zoe', roleA: 'Role', roleB: 'Role' },
          { id: 1, name: 'Alice', roleA: 'Role', roleB: 'Role' },
        ],
        crew: [],
        directors: [],
        writers: [],
      }
      const { container } = render(<ResultsPanel results={results} />)
      const names = container.querySelectorAll('.person-name')
      expect(names[0].textContent).toBe('Alice')
      expect(names[1].textContent).toBe('Zoe')
    })
  })
  ```

#### 6. **ShareButton.jsx** (Component)
- **File:** `src/__tests__/components/ShareButton.test.js`
- **Tests:**
  ```javascript
  describe('ShareButton', () => {
    const mockUrl = 'https://example.com/comparison/uuid-123'

    test('should render share button', () => {
      const { getByRole } = render(<ShareButton url={mockUrl} />)
      expect(getByRole('button')).toBeInTheDocument()
    })

    test('should copy URL to clipboard on click', async () => {
      Object.assign(navigator, {
        clipboard: { writeText: vi.fn(() => Promise.resolve()) },
      })
      const { getByRole } = render(<ShareButton url={mockUrl} />)
      fireEvent.click(getByRole('button'))
      await waitFor(() => {
        expect(navigator.clipboard.writeText).toHaveBeenCalledWith(mockUrl)
      })
    })

    test('should show success message after copy', async () => {
      Object.assign(navigator, {
        clipboard: { writeText: vi.fn(() => Promise.resolve()) },
      })
      const { getByRole, getByText } = render(<ShareButton url={mockUrl} />)
      fireEvent.click(getByRole('button'))
      await waitFor(() => {
        expect(getByText(/copied/i)).toBeInTheDocument()
      })
    })

    test('should handle clipboard errors gracefully', async () => {
      Object.assign(navigator, {
        clipboard: {
          writeText: vi.fn(() => Promise.reject(new Error('Copy failed')))
        },
      })
      const { getByRole, getByText } = render(<ShareButton url={mockUrl} />)
      fireEvent.click(getByRole('button'))
      await waitFor(() => {
        expect(getByText(/unable to copy/i)).toBeInTheDocument()
      })
    })
  })
  ```

#### 7. **Cloud Functions** (Backend)
- **File:** `functions/__tests__/compareProjects.test.js`
- **Tests:**
  ```javascript
  describe('compareProjects Cloud Function', () => {
    test('should return cached comparison if exists', async () => {
      const projectA = { id: 1, type: 'tv' }
      const projectB = { id: 2, type: 'tv' }
      // Mock Firestore to return existing comparison
      const result = await compareProjects(projectA, projectB)
      expect(result.id).toBeDefined() // UUID
      expect(result.results).toBeDefined()
    })

    test('should generate new UUID for new comparison', async () => {
      const projectA = { id: 100, type: 'tv' }
      const projectB = { id: 101, type: 'tv' }
      const result = await compareProjects(projectA, projectB)
      expect(result.id).toMatch(/^[0-9a-f-]{36}$/) // UUID format
    })

    test('should return error if TMDB API fails', async () => {
      // Mock TMDB API to fail
      const result = await compareProjects({ id: 1 }, { id: 2 })
      expect(result.error).toBeDefined()
    })

    test('should cache results in Firestore', async () => {
      const projectA = { id: 1, type: 'tv' }
      const projectB = { id: 2, type: 'tv' }
      const mockFirestore = vi.spyOn(db, 'collection')
      await compareProjects(projectA, projectB)
      expect(mockFirestore).toHaveBeenCalledWith('comparisons')
    })
  })
  ```

### Test Execution
```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage

# Run specific test file
npm run test -- SearchPanel.test.js
```

### Coverage Targets
```
Statements   : ≥80% (src files only)
Branches     : ≥75% (conditional logic)
Functions    : ≥80% (testable functions)
Lines        : ≥80% (actual code lines)
```

### package.json Scripts
```json
{
  "scripts": {
    "test": "vitest",
    "test:watch": "vitest --watch",
    "test:coverage": "vitest --coverage",
    "test:ui": "vitest --ui"
  }
}
```

### Test Best Practices
1. **Test behavior, not implementation** - Focus on what user sees, not how it works
2. **Mock external dependencies** - Firestore, TMDB API, clipboard
3. **Use descriptive test names** - "should return cached comparison if exists" not "test1"
4. **Keep tests focused** - One assertion per test when possible
5. **Use data-testid for hard-to-query elements** - For accessibility testing
6. **Clean up after each test** - Reset mocks, clear state

---

## Testing Checklist

- [ ] Search functionality works for movies and TV shows
- [ ] TV shows correctly fetch aggregate_credits
- [ ] Media lookups are cached in Firestore
- [ ] Subsequent searches for same media use cache (not TMDB)
- [ ] Comparisons are cached in Firestore with UUID
- [ ] Duplicate comparisons return same UUID/cached results
- [ ] Shareable URL works: `/comparison/{uuid}`
- [ ] Shared comparisons load instantly (from cache)
- [ ] Share button copies URL to clipboard
- [ ] View count increments on comparison view
- [ ] Responsive design works on mobile/tablet/desktop
- [ ] Error messages for "Comparison not found"
- [ ] Production build creates optimized dist folder
- [ ] Firebase deployment successful
- [ ] Cloud Functions deploy and execute correctly
- [ ] Firestore security rules allow public reads
- [ ] App loads correctly from Firebase domain
- [ ] Shareable links work from other users/browsers

---

## Notes

- TMDB API Documentation: https://developers.themoviedb.org/3
- Vite Documentation: https://vitejs.dev/
- Tailwind CSS Documentation: https://tailwindcss.com/
- Firebase Hosting Documentation: https://firebase.google.com/docs/hosting
