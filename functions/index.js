import { onRequest } from 'firebase-functions/v2/https'
import { defineSecret } from 'firebase-functions/params'
import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import axios from 'axios'
import { v4 as uuidv4 } from 'uuid'

// Initialize Firebase Admin
initializeApp()
const db = getFirestore()

// Define the TMDB API key secret
const TMDB_API_KEY = defineSecret('TMDB_API_KEY')

const TMDB_BASE_URL = 'https://api.themoviedb.org/3'

// CORS configuration
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

// Helper to make TMDB API requests
async function tmdbRequest(endpoint, apiKey, params = {}) {
  const response = await axios.get(`${TMDB_BASE_URL}${endpoint}`, {
    params: {
      api_key: apiKey,
      ...params,
    },
  })
  return response.data
}

// Search for movies and TV shows
export const searchMedia = onRequest(
  { secrets: [TMDB_API_KEY], cors: true },
  async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.set(corsHeaders)
      res.status(204).send('')
      return
    }

    try {
      const { query, type = 'multi' } = req.query

      if (!query) {
        res.status(400).json({ error: 'Query parameter is required' })
        return
      }

      const endpoint = type === 'multi' ? '/search/multi' : `/search/${type}`
      const data = await tmdbRequest(endpoint, TMDB_API_KEY.value(), {
        query,
        include_adult: false,
      })

      // Filter to only movies and TV shows
      const results = data.results
        .filter((item) => item.media_type === 'movie' || item.media_type === 'tv' || type !== 'multi')
        .map((item) => ({
          id: item.id,
          title: item.title || item.name,
          type: item.media_type || type,
          posterPath: item.poster_path,
          releaseDate: item.release_date || item.first_air_date,
          overview: item.overview,
          voteAverage: item.vote_average,
        }))

      res.json(results)
    } catch (error) {
      console.error('Search error:', error)
      res.status(500).json({ error: 'Failed to search media' })
    }
  }
)

// Get media details
export const getMediaDetails = onRequest(
  { secrets: [TMDB_API_KEY], cors: true },
  async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.set(corsHeaders)
      res.status(204).send('')
      return
    }

    try {
      const { mediaId, mediaType } = req.query

      if (!mediaId || !mediaType) {
        res.status(400).json({ error: 'mediaId and mediaType are required' })
        return
      }

      // Check cache first
      const cacheKey = `${mediaType}_${mediaId}`
      const cacheRef = db.collection('media_cache').doc(cacheKey)
      const cached = await cacheRef.get()

      if (cached.exists) {
        res.json(cached.data())
        return
      }

      // Fetch from TMDB
      const data = await tmdbRequest(`/${mediaType}/${mediaId}`, TMDB_API_KEY.value())

      const result = {
        id: data.id,
        type: mediaType,
        title: data.title || data.name,
        posterPath: data.poster_path || null,
        backdropPath: data.backdrop_path || null,
        overview: data.overview || null,
        releaseDate: data.release_date || data.first_air_date || null,
        voteAverage: data.vote_average || null,
        numberOfSeasons: data.number_of_seasons || null,
        numberOfEpisodes: data.number_of_episodes || null,
        runtime: data.runtime || null,
        cachedAt: new Date(),
      }

      // Cache the result
      await cacheRef.set(result)

      res.json(result)
    } catch (error) {
      console.error('Get details error:', error)
      res.status(500).json({ error: 'Failed to get media details' })
    }
  }
)

// Get media credits
export const getMediaCredits = onRequest(
  { secrets: [TMDB_API_KEY], cors: true },
  async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.set(corsHeaders)
      res.status(204).send('')
      return
    }

    try {
      const { mediaId, mediaType } = req.query

      if (!mediaId || !mediaType) {
        res.status(400).json({ error: 'mediaId and mediaType are required' })
        return
      }

      // Check cache first
      const cacheKey = `${mediaType}_${mediaId}_credits`
      const cacheRef = db.collection('media_credits_cache').doc(cacheKey)
      const cached = await cacheRef.get()

      if (cached.exists) {
        res.json(cached.data())
        return
      }

      // TV shows use aggregate_credits
      const endpoint = mediaType === 'tv'
        ? `/${mediaType}/${mediaId}/aggregate_credits`
        : `/${mediaType}/${mediaId}/credits`

      const data = await tmdbRequest(endpoint, TMDB_API_KEY.value())

      // Normalize the data structure
      const cast = (data.cast || []).map((person) => ({
        id: person.id,
        name: person.name,
        character: mediaType === 'tv'
          ? person.roles?.map((r) => r.character).join(', ') || ''
          : person.character || '',
        profilePath: person.profile_path,
        order: person.order,
      }))

      const crew = (data.crew || []).map((person) => ({
        id: person.id,
        name: person.name,
        job: mediaType === 'tv'
          ? person.jobs?.map((j) => j.job).join(', ') || person.job || ''
          : person.job || '',
        department: person.department,
        profilePath: person.profile_path,
      }))

      const result = {
        tmdbId: parseInt(mediaId),
        type: mediaType,
        cast,
        crew,
        cachedAt: new Date(),
      }

      // Cache the result
      await cacheRef.set(result)

      res.json(result)
    } catch (error) {
      console.error('Get credits error:', error)
      res.status(500).json({ error: 'Failed to get media credits' })
    }
  }
)

// Compare two projects
export const compareProjects = onRequest(
  { secrets: [TMDB_API_KEY], cors: true },
  async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.set(corsHeaders)
      res.status(204).send('')
      return
    }

    try {
      const { projectAId, projectAType, projectBId, projectBType } = req.body || req.query

      if (!projectAId || !projectAType || !projectBId || !projectBType) {
        res.status(400).json({ error: 'All project parameters are required' })
        return
      }

      // Create a hash for deduplication (always put smaller ID first)
      const hash = [projectAId, projectBId].sort().join('_')

      // Check for existing comparison
      const existingQuery = await db
        .collection('comparisons')
        .where('projectAB_hash', '==', hash)
        .limit(1)
        .get()

      if (!existingQuery.empty) {
        const existing = existingQuery.docs[0].data()
        // Increment view count
        await existingQuery.docs[0].ref.update({
          viewCount: (existing.viewCount || 0) + 1,
        })
        res.json(existing)
        return
      }

      // Get credits for both projects
      const [creditsA, creditsB] = await Promise.all([
        getCreditsFromCacheOrFetch(projectAId, projectAType, TMDB_API_KEY.value()),
        getCreditsFromCacheOrFetch(projectBId, projectBType, TMDB_API_KEY.value()),
      ])

      // Get details for both projects
      const [detailsA, detailsB] = await Promise.all([
        getDetailsFromCacheOrFetch(projectAId, projectAType, TMDB_API_KEY.value()),
        getDetailsFromCacheOrFetch(projectBId, projectBType, TMDB_API_KEY.value()),
      ])

      // Compare credits
      const results = compareCreditsLogic(creditsA, creditsB, detailsA.title, detailsB.title)

      // Create comparison document
      const comparisonId = uuidv4()
      const comparison = {
        id: comparisonId,
        projectA: {
          tmdbId: parseInt(projectAId),
          type: projectAType,
          title: detailsA.title,
          posterPath: detailsA.posterPath,
        },
        projectB: {
          tmdbId: parseInt(projectBId),
          type: projectBType,
          title: detailsB.title,
          posterPath: detailsB.posterPath,
        },
        results,
        projectAB_hash: hash,
        createdAt: new Date(),
        viewCount: 1,
      }

      await db.collection('comparisons').doc(comparisonId).set(comparison)

      res.json(comparison)
    } catch (error) {
      console.error('Compare projects error:', error)
      res.status(500).json({ error: 'Failed to compare projects' })
    }
  }
)

// Get a comparison by ID
export const getComparison = onRequest(
  { cors: true },
  async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.set(corsHeaders)
      res.status(204).send('')
      return
    }

    try {
      const { comparisonId } = req.query

      if (!comparisonId) {
        res.status(400).json({ error: 'comparisonId is required' })
        return
      }

      const doc = await db.collection('comparisons').doc(comparisonId).get()

      if (!doc.exists) {
        res.status(404).json({ error: 'Comparison not found' })
        return
      }

      // Increment view count
      await doc.ref.update({
        viewCount: (doc.data().viewCount || 0) + 1,
      })

      res.json(doc.data())
    } catch (error) {
      console.error('Get comparison error:', error)
      res.status(500).json({ error: 'Failed to get comparison' })
    }
  }
)

// Helper functions
async function getCreditsFromCacheOrFetch(mediaId, mediaType, apiKey) {
  const cacheKey = `${mediaType}_${mediaId}_credits`
  const cacheRef = db.collection('media_credits_cache').doc(cacheKey)
  const cached = await cacheRef.get()

  if (cached.exists) {
    return cached.data()
  }

  const endpoint = mediaType === 'tv'
    ? `/${mediaType}/${mediaId}/aggregate_credits`
    : `/${mediaType}/${mediaId}/credits`

  const data = await tmdbRequest(endpoint, apiKey)

  const cast = (data.cast || []).map((person) => ({
    id: person.id,
    name: person.name,
    character: mediaType === 'tv'
      ? person.roles?.map((r) => r.character).join(', ') || ''
      : person.character || '',
    profilePath: person.profile_path,
    order: person.order,
  }))

  const crew = (data.crew || []).map((person) => ({
    id: person.id,
    name: person.name,
    job: mediaType === 'tv'
      ? person.jobs?.map((j) => j.job).join(', ') || person.job || ''
      : person.job || '',
    department: person.department,
    profilePath: person.profile_path,
  }))

  const result = { tmdbId: parseInt(mediaId), type: mediaType, cast, crew, cachedAt: new Date() }
  await cacheRef.set(result)

  return result
}

async function getDetailsFromCacheOrFetch(mediaId, mediaType, apiKey) {
  const cacheKey = `${mediaType}_${mediaId}`
  const cacheRef = db.collection('media_cache').doc(cacheKey)
  const cached = await cacheRef.get()

  if (cached.exists) {
    return cached.data()
  }

  const data = await tmdbRequest(`/${mediaType}/${mediaId}`, apiKey)

  const result = {
    id: data.id,
    type: mediaType,
    title: data.title || data.name,
    posterPath: data.poster_path || null,
    backdropPath: data.backdrop_path || null,
    overview: data.overview || null,
    releaseDate: data.release_date || data.first_air_date || null,
    voteAverage: data.vote_average || null,
    numberOfSeasons: data.number_of_seasons || null,
    numberOfEpisodes: data.number_of_episodes || null,
    runtime: data.runtime || null,
    cachedAt: new Date(),
  }

  await cacheRef.set(result)

  return result
}

function compareCreditsLogic(creditsA, creditsB, projectATitle, projectBTitle) {
  const results = {
    cast: [],
    crew: [],
    directors: [],
    writers: [],
  }

  const castBMap = new Map(creditsB.cast.map((p) => [p.id, p]))
  const crewBMap = new Map(creditsB.crew.map((p) => [p.id, p]))

  // Find shared cast
  for (const personA of creditsA.cast) {
    const personB = castBMap.get(personA.id)
    if (personB) {
      results.cast.push({
        id: personA.id,
        name: personA.name,
        profilePath: personA.profilePath || personB.profilePath,
        roleA: personA.character,
        roleB: personB.character,
        projectATitle,
        projectBTitle,
        category: 'cast',
      })
    }
  }

  // Find shared crew
  for (const personA of creditsA.crew) {
    const personB = crewBMap.get(personA.id)
    if (personB) {
      const sharedPerson = {
        id: personA.id,
        name: personA.name,
        profilePath: personA.profilePath || personB.profilePath,
        roleA: personA.job,
        roleB: personB.job,
        projectATitle,
        projectBTitle,
      }

      const isDirectorA = isDirector(personA)
      const isDirectorB = isDirector(personB)
      const isWriterA = isWriter(personA)
      const isWriterB = isWriter(personB)

      if (isDirectorA || isDirectorB) {
        results.directors.push({ ...sharedPerson, category: 'director' })
      } else if (isWriterA || isWriterB) {
        results.writers.push({ ...sharedPerson, category: 'writer' })
      } else {
        results.crew.push({ ...sharedPerson, category: 'crew' })
      }
    }
  }

  // Deduplicate and sort
  results.directors = deduplicateById(results.directors)
  results.writers = deduplicateById(results.writers)
  results.crew = deduplicateById(results.crew)

  const directorIds = new Set(results.directors.map((p) => p.id))
  const writerIds = new Set(results.writers.map((p) => p.id))
  results.crew = results.crew.filter((p) => !directorIds.has(p.id) && !writerIds.has(p.id))

  results.cast.sort((a, b) => a.name.localeCompare(b.name))
  results.crew.sort((a, b) => a.name.localeCompare(b.name))
  results.directors.sort((a, b) => a.name.localeCompare(b.name))
  results.writers.sort((a, b) => a.name.localeCompare(b.name))

  return results
}

function isDirector(person) {
  const job = (person.job || '').toLowerCase()
  const department = (person.department || '').toLowerCase()
  return department === 'directing' || job.includes('director') || job === 'creator'
}

function isWriter(person) {
  const job = (person.job || '').toLowerCase()
  const department = (person.department || '').toLowerCase()
  return department === 'writing' || job.includes('writer') || job.includes('screenplay') || job.includes('story')
}

function deduplicateById(array) {
  const seen = new Set()
  return array.filter((item) => {
    if (seen.has(item.id)) return false
    seen.add(item.id)
    return true
  })
}

// Get recent comparisons
export const getRecentComparisons = onRequest(
  { cors: true },
  async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.set(corsHeaders)
      res.status(204).send('')
      return
    }

    try {
      const snapshot = await db
        .collection('recentComparisons')
        .orderBy('timestamp', 'desc')
        .limit(10)
        .get()

      const comparisons = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp?.toDate?.()?.toISOString() || doc.data().timestamp,
      }))

      res.json(comparisons)
    } catch (error) {
      console.error('Get recent comparisons error:', error)
      res.status(500).json({ error: 'Failed to get recent comparisons' })
    }
  }
)

// Save a recent comparison
export const saveRecentComparison = onRequest(
  { cors: true },
  async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.set(corsHeaders)
      res.status(204).send('')
      return
    }

    try {
      const { projectA, projectB, connectionCount } = req.body

      if (!projectA || !projectB) {
        res.status(400).json({ error: 'projectA and projectB are required' })
        return
      }

      // Generate comparison key (bidirectional - A vs B === B vs A)
      const keyA = `${projectA.mediaType || projectA.type}-${projectA.id}`
      const keyB = `${projectB.mediaType || projectB.type}-${projectB.id}`
      const comparisonKey = [keyA, keyB].sort().join('_vs_')

      // Check for existing comparison
      const existingQuery = await db
        .collection('recentComparisons')
        .where('comparisonKey', '==', comparisonKey)
        .limit(1)
        .get()

      if (!existingQuery.empty) {
        // Update existing comparison
        const existingDoc = existingQuery.docs[0]
        await existingDoc.ref.update({
          connectionCount,
          timestamp: new Date(),
        })
        res.json({
          id: existingDoc.id,
          ...existingDoc.data(),
          connectionCount,
          timestamp: new Date().toISOString(),
        })
        return
      }

      // Create new comparison
      const comparisonData = {
        projectA: {
          id: projectA.id || projectA.tmdbId,
          title: projectA.title,
          posterPath: projectA.posterPath || null,
          mediaType: projectA.type || projectA.mediaType,
          year: projectA.releaseDate?.split('-')[0] || null,
        },
        projectB: {
          id: projectB.id || projectB.tmdbId,
          title: projectB.title,
          posterPath: projectB.posterPath || null,
          mediaType: projectB.type || projectB.mediaType,
          year: projectB.releaseDate?.split('-')[0] || null,
        },
        connectionCount,
        comparisonKey,
        timestamp: new Date(),
      }

      const docRef = await db.collection('recentComparisons').add(comparisonData)

      res.json({
        id: docRef.id,
        ...comparisonData,
        timestamp: comparisonData.timestamp.toISOString(),
      })
    } catch (error) {
      console.error('Save recent comparison error:', error)
      res.status(500).json({ error: 'Failed to save recent comparison' })
    }
  }
)
