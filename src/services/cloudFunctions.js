import axios from 'axios'

// In development, use the emulator URL
// In production, this will be the deployed Cloud Functions URL
const FUNCTIONS_BASE_URL = import.meta.env.VITE_FUNCTIONS_URL || 'http://127.0.0.1:5001/crossover-event/us-central1'

const api = axios.create({
  baseURL: FUNCTIONS_BASE_URL,
})

// Search for movies and TV shows
export async function searchMedia(query, type = 'multi') {
  if (!query || query.trim().length === 0) {
    return []
  }

  const response = await api.get('/searchMedia', {
    params: {
      query: query.trim(),
      type,
    },
  })

  return response.data
}

// Get media details
export async function getMediaDetails(mediaId, mediaType) {
  const response = await api.get('/getMediaDetails', {
    params: {
      mediaId,
      mediaType,
    },
  })

  return response.data
}

// Get media credits
export async function getMediaCredits(mediaId, mediaType) {
  const response = await api.get('/getMediaCredits', {
    params: {
      mediaId,
      mediaType,
    },
  })

  return response.data
}

// Compare two projects
export async function compareProjects(projectA, projectB) {
  const response = await api.post('/compareProjects', {
    projectAId: projectA.id,
    projectAType: projectA.type,
    projectBId: projectB.id,
    projectBType: projectB.type,
  })

  return response.data
}

// Get a comparison by ID
export async function getComparison(comparisonId) {
  const response = await api.get('/getComparison', {
    params: {
      comparisonId,
    },
  })

  return response.data
}

// Image URL helpers (these don't need the API)
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p'

export function getPosterUrl(posterPath, size = 'w342') {
  if (!posterPath) return null
  return `${TMDB_IMAGE_BASE}/${size}${posterPath}`
}

export function getProfileUrl(profilePath, size = 'w185') {
  if (!profilePath) return null
  return `${TMDB_IMAGE_BASE}/${size}${profilePath}`
}
