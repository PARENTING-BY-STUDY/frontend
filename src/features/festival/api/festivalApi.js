import { client } from '../../../api/client'

const festivalUrl = ({ gameId, year }) => `/v1/games/${gameId}/years/${year}/festival`
const matchUrl = ({ matchId, ...festival }) => `${festivalUrl(festival)}/matches/${matchId}`

const get = async (url) => (await client.get(url)).data
const post = async (url, body, key) =>
  (await client.post(url, body, { headers: { 'Idempotency-Key': key } })).data

// FES-API-012
export const getEvents = (festival) => get(`${festivalUrl(festival)}/events`)
// FES-API-001
export const selectEvent = (festival, body, key) =>
  post(`${festivalUrl(festival)}/selections`, body, key)
// FES-API-007
export const skipFestival = (festival, key) => post(`${festivalUrl(festival)}/skips`, undefined, key)
// FES-API-008
export const getBracket = (festival) => get(`${festivalUrl(festival)}/bracket`)
// FES-API-010
export const retryContent = (festival, key) =>
  post(`${festivalUrl(festival)}/content-retries`, undefined, key)

// FES-API-011: 진행 중인 경기를 그만둔다. 보낼 내용은 없고 요청 키만 보낸다.
export const forfeitMatch = (match, key) => post(`${matchUrl(match)}/forfeits`, undefined, key)

// FES-API-013, 002
export const getSpeedBingo = (match) => get(`${matchUrl(match)}/speed-bingo`)
export const submitSpeedBingo = (match, body, key) =>
  post(`${matchUrl(match)}/speed-bingo/submissions`, body, key)
// FES-API-014, 003
export const getPinpoint = (match) => get(`${matchUrl(match)}/pinpoint`)
export const submitPinpoint = (match, body, key) =>
  post(`${matchUrl(match)}/pinpoint/submissions`, body, key)
// FES-API-015, 004
export const getSpeedBell = (match) => get(`${matchUrl(match)}/speed-bell`)
export const strikeSpeedBell = (match, body, key) =>
  post(`${matchUrl(match)}/speed-bell/strikes`, body, key)
// FES-API-016, 005
export const getWordPuzzle = (match) => get(`${matchUrl(match)}/word-puzzle`)
export const submitWordPuzzle = (match, body, key) =>
  post(`${matchUrl(match)}/word-puzzle/submissions`, body, key)
