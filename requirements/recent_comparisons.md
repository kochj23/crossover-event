# Recent Comparisons Feature

## Overview
Display a list of the 10 most recent comparisons on the homepage, allowing users to quickly revisit previous searches and discover popular comparisons.

## Location
- **Page**: Homepage only
- **Position**: Below the search section, above the footer

## Data Requirements

Each comparison entry should display:
| Field | Description |
|-------|-------------|
| Rank | Position 1-10 based on recency |
| Project A Poster | Thumbnail image (w92 from TMDB) |
| Project B Poster | Thumbnail image (w92 from TMDB) |
| Project A Title | Movie/TV show name |
| Project B Title | Movie/TV show name |
| Connection Count | Number of shared cast/crew |
| Timestamp | Relative time (e.g., "2 hours ago", "Yesterday") |

## User Interactions

| Action | Result |
|--------|--------|
| Click on comparison row | Navigate to results page for that comparison |
| Hover on row | Visual feedback (slide right, border glow) |
| Click "View all history" | Future: Navigate to full history page |

## Storage

- Store comparisons in **Firestore** (global, shared across all users)
- Collection: `recentComparisons`
- Query: Order by `timestamp` descending, limit 10
- Document structure:
  ```json
  {
    "id": "auto-generated-doc-id",
    "projectA": {
      "id": 238,
      "title": "The Godfather",
      "posterPath": "/3bhkrj58Vber1pFTJCABhwGnazB.jpg",
      "mediaType": "movie",
      "year": 1972
    },
    "projectB": {
      "id": 769,
      "title": "Goodfellas",
      "posterPath": "/aKuFiU82s5ISJpGZp7YkIr3kCUd.jpg",
      "mediaType": "movie",
      "year": 1990
    },
    "connectionCount": 12,
    "timestamp": "2024-12-29T10:30:00Z"
  }
  ```

### Write Behavior
- When a user completes a comparison, add a new document to the collection
- Check for duplicate comparisons (same projectA.id + projectB.id pair) before inserting
  - If duplicate exists, update the timestamp and connectionCount instead of creating new entry
- Consider the pair bidirectional (A vs B === B vs A)

### Cleanup (Optional)
- Periodic cleanup of old entries beyond a certain threshold (e.g., keep last 100)
- Can be done via Cloud Function or manual maintenance

## UI States

### Empty State
When no recent comparisons exist:
- Display message: "No recent comparisons yet"
- Subtext: "Search for two projects above to discover their connections"

### Loading State
- Show skeleton loaders for each row while data loads from localStorage

### Populated State
- Show up to 10 comparison rows
- Ordered by most recent first

## Design Reference
See mockup: `requirements/mockup_cinema_noir.html`

## Out of Scope
- "View all history" functionality (future feature)
- Syncing history across devices
- Sharing comparisons
