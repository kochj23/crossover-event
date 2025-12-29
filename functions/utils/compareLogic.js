// Compare credits logic - extracted for testability

export function compareCreditsLogic(creditsA, creditsB, projectATitle, projectBTitle) {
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

export function isDirector(person) {
  const job = (person.job || '').toLowerCase()
  const department = (person.department || '').toLowerCase()
  return department === 'directing' || job.includes('director') || job === 'creator'
}

export function isWriter(person) {
  const job = (person.job || '').toLowerCase()
  const department = (person.department || '').toLowerCase()
  return department === 'writing' || job.includes('writer') || job.includes('screenplay') || job.includes('story')
}

export function deduplicateById(array) {
  const seen = new Set()
  return array.filter((item) => {
    if (seen.has(item.id)) return false
    seen.add(item.id)
    return true
  })
}

export function normalizeCredits(data, mediaType) {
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

  return { cast, crew }
}

export function createProjectHash(projectAId, projectBId) {
  return [projectAId, projectBId].sort().join('_')
}
