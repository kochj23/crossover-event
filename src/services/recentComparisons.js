import { db } from './firebase'
import {
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  addDoc,
  updateDoc,
  where,
  serverTimestamp,
} from 'firebase/firestore'

const COLLECTION_NAME = 'recentComparisons'
const MAX_RECENT = 10

/**
 * Generate a normalized comparison key for deduplication
 * Ensures A vs B === B vs A
 */
function getComparisonKey(projectA, projectB) {
  const keyA = `${projectA.mediaType || projectA.type}-${projectA.id || projectA.tmdbId}`
  const keyB = `${projectB.mediaType || projectB.type}-${projectB.id || projectB.tmdbId}`
  // Sort to ensure consistent key regardless of order
  return [keyA, keyB].sort().join('_vs_')
}

/**
 * Fetch the 10 most recent comparisons from Firestore
 * @returns {Promise<Array>} Array of recent comparison objects
 */
export async function getRecentComparisons() {
  const comparisonsRef = collection(db, COLLECTION_NAME)
  const q = query(
    comparisonsRef,
    orderBy('timestamp', 'desc'),
    limit(MAX_RECENT)
  )

  const snapshot = await getDocs(q)
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    // Convert Firestore timestamp to ISO string for consistency
    timestamp: doc.data().timestamp?.toDate?.()?.toISOString() || doc.data().timestamp,
  }))
}

/**
 * Save a comparison to Firestore
 * Updates existing comparison if duplicate found (bidirectional match)
 * @param {Object} projectA - First project data
 * @param {Object} projectB - Second project data
 * @param {number} connectionCount - Number of connections found
 * @param {string} comparisonId - The ID of the comparison in the comparisons collection
 * @returns {Promise<Object>} The saved comparison document
 */
export async function saveRecentComparison(projectA, projectB, connectionCount, comparisonId) {
  const comparisonsRef = collection(db, COLLECTION_NAME)
  const comparisonKey = getComparisonKey(projectA, projectB)

  // Check for existing comparison with the same key
  const existingQuery = query(
    comparisonsRef,
    where('comparisonKey', '==', comparisonKey),
    limit(1)
  )

  const existingSnapshot = await getDocs(existingQuery)

  if (!existingSnapshot.empty) {
    // Update existing comparison
    const existingDoc = existingSnapshot.docs[0]
    await updateDoc(existingDoc.ref, {
      connectionCount,
      comparisonId,
      timestamp: serverTimestamp(),
    })
    return {
      id: existingDoc.id,
      ...existingDoc.data(),
      connectionCount,
      comparisonId,
      timestamp: new Date().toISOString(),
    }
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
    comparisonId,
    comparisonKey,
    timestamp: serverTimestamp(),
  }

  const docRef = await addDoc(comparisonsRef, comparisonData)

  return {
    id: docRef.id,
    ...comparisonData,
    timestamp: new Date().toISOString(),
  }
}

/**
 * Format a timestamp into a human-readable relative time string
 * @param {string|Date} timestamp - ISO string or Date object
 * @returns {string} Relative time string (e.g., "2 hours ago", "Yesterday")
 */
export function formatRelativeTime(timestamp) {
  if (!timestamp) return ''

  const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp
  const now = new Date()
  const diffMs = now - date
  const diffSeconds = Math.floor(diffMs / 1000)
  const diffMinutes = Math.floor(diffSeconds / 60)
  const diffHours = Math.floor(diffMinutes / 60)
  const diffDays = Math.floor(diffHours / 24)
  const diffWeeks = Math.floor(diffDays / 7)

  if (diffMinutes < 1) {
    return 'Just now'
  } else if (diffMinutes < 60) {
    return `${diffMinutes} minute${diffMinutes === 1 ? '' : 's'} ago`
  } else if (diffHours < 24) {
    return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`
  } else if (diffDays === 1) {
    return 'Yesterday'
  } else if (diffDays < 7) {
    return `${diffDays} days ago`
  } else if (diffWeeks === 1) {
    return '1 week ago'
  } else {
    return `${diffWeeks} weeks ago`
  }
}
