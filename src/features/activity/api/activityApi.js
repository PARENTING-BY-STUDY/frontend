import { client } from '../../../api/client'

const slotUrl = (gameId, slotId) => `/v1/games/${gameId}/activity-slots/${slotId}`
const withKey = (key) => ({ headers: { 'Idempotency-Key': key } })

// ACT-API-011: 행동칸 상태와 이어서 풀 문항
export async function getActivitySlot({ gameId, slotId }) {
  const { data } = await client.get(slotUrl(gameId, slotId))
  return data
}

// ACT-API-002
export async function startQuiz({ gameId, slotId, key }) {
  const { data } = await client.post(
    `${slotUrl(gameId, slotId)}/quiz-attempts`,
    undefined,
    withKey(key),
  )
  return data
}

// ACT-API-003(O/X: answer), 004(4지선다: choiceId), 005(주관식: answer)
// TODO(ACT-API-003~005): 정답 보기(correctChoiceId), 예시 답(modelAnswer), 원문 위치(source.locator)는
// 아직 응답에 없다. 생기면 화면에 보인다.
export async function submitAnswer({ gameId, attemptId, questionId, body, key }) {
  const { data } = await client.post(
    `/v1/games/${gameId}/quiz-attempts/${attemptId}/questions/${questionId}/answers`,
    body,
    withKey(key),
  )
  return data
}

// ACT-API-014
export async function getFlashcards({ gameId, slotId }) {
  const { data } = await client.get(`${slotUrl(gameId, slotId)}/flashcards`)
  return data
}

// ACT-API-001: decision은 PASS(통과) 또는 SAVE(보관)
export async function submitFlashcards({ gameId, slotId, cards, key }) {
  const { data } = await client.post(
    `${slotUrl(gameId, slotId)}/flashcards/submissions`,
    { cards },
    withKey(key),
  )
  return data
}
