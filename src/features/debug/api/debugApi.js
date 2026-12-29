import { client } from '../../../api/client'

const send = async (method, { gameId, path, body, key }) => {
  const { data } = await client.request({
    method,
    url: `/v1/debug/games/${gameId}/${path}`,
    data: body,
    headers: { 'Idempotency-Key': key },
  })
  return data
}

// DBG-API-001: body { year, month }
export const jumpTime = (request) => send('post', { ...request, path: 'time-jumps' })

// DBG-API-002: body { stats: [{ code, value }], stress, affection } 중 바꿀 값만
export const injectStats = (request) => send('put', { ...request, path: 'stats' })

// DBG-API-003: body { type: 'RUNAWAY' | 'ENDING' }
export const runJudgment = (request) => send('post', { ...request, path: 'judgments' })

// DBG-API-004: body { eventKind }
export const runFestival = (request) => send('post', { ...request, path: 'festival-runs' })
