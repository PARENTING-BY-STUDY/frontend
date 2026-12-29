import { client } from '../../../api/client'

// DOC-API-014: 소주제 진입. 그 소주제의 노트 장이 있는지 확인하고 없으면 더한다.
export async function enterSubtopic({ gameId, subtopicId, requestKey }) {
  const { data } = await client.post(`/v1/games/${gameId}/subtopics/${subtopicId}/entries`, undefined, {
    headers: { 'Idempotency-Key': requestKey },
  })
  return data
}

// DOC-API-015
export async function getNote(gameId, documentId) {
  const { data } = await client.get(`/v1/games/${gameId}/subjects/${documentId}/note`)
  return data
}

// DOC-API-007
export async function getArchivedNotes() {
  const { data } = await client.get('/v1/archived-notes')
  return data.notes
}

// DOC-API-008
export async function getArchivedNote(archivedNoteId) {
  const { data } = await client.get(`/v1/archived-notes/${archivedNoteId}`)
  return data
}

// DOC-API-009
export async function deleteArchivedNote(archivedNoteId) {
  await client.delete(`/v1/archived-notes/${archivedNoteId}`)
}

// DOC-API-005
export async function getKeptCards() {
  const { data } = await client.get('/v1/flashcard-box')
  return data
}

// DOC-API-006
export async function deleteKeptCard(cardId) {
  await client.delete(`/v1/flashcard-box/cards/${cardId}`)
}
