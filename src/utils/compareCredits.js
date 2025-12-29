// Compare two credit lists and find shared cast and crew
export function compareCredits(creditsA, creditsB, projectATitle, projectBTitle) {
  const results = {
    cast: [],
    crew: [],
    directors: [],
    writers: [],
  }

  // Create lookup maps for credits B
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

  // Find shared crew and categorize
  for (const personA of creditsA.crew) {
    const personB = crewBMap.get(personA.id)
    if (personB) {
      const sharedPerson = {
        id: personA.id,
        name: personA.name,
        profilePath: personA.profilePath || personB.profilePath,
        roleA: personA.job,
        roleB: personB.job,
        departmentA: personA.department,
        departmentB: personB.department,
        projectATitle,
        projectBTitle,
      }

      // Categorize based on job/department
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

  // Remove duplicates (same person might appear in multiple categories)
  results.directors = deduplicateById(results.directors)
  results.writers = deduplicateById(results.writers)
  results.crew = deduplicateById(results.crew)

  // Remove people from crew if they're already in directors or writers
  const directorIds = new Set(results.directors.map((p) => p.id))
  const writerIds = new Set(results.writers.map((p) => p.id))
  results.crew = results.crew.filter(
    (p) => !directorIds.has(p.id) && !writerIds.has(p.id)
  )

  // Sort all categories alphabetically by name
  results.cast.sort((a, b) => a.name.localeCompare(b.name))
  results.crew.sort((a, b) => a.name.localeCompare(b.name))
  results.directors.sort((a, b) => a.name.localeCompare(b.name))
  results.writers.sort((a, b) => a.name.localeCompare(b.name))

  return results
}

function isDirector(person) {
  const job = (person.job || '').toLowerCase()
  const department = (person.department || '').toLowerCase()
  return (
    department === 'directing' ||
    job.includes('director') ||
    job === 'creator'
  )
}

function isWriter(person) {
  const job = (person.job || '').toLowerCase()
  const department = (person.department || '').toLowerCase()
  return (
    department === 'writing' ||
    job.includes('writer') ||
    job.includes('screenplay') ||
    job.includes('story')
  )
}

function deduplicateById(array) {
  const seen = new Set()
  return array.filter((item) => {
    if (seen.has(item.id)) return false
    seen.add(item.id)
    return true
  })
}

// Get total count of shared people
export function getTotalSharedCount(results) {
  return (
    results.cast.length +
    results.crew.length +
    results.directors.length +
    results.writers.length
  )
}

// Check if there are any shared people
export function hasSharedPeople(results) {
  return getTotalSharedCount(results) > 0
}
