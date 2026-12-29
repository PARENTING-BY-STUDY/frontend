import { client } from '../../../api/client'

// REL-API-006: 가출 중 다음 달로 한 달 넘긴다. fromYear·fromMonth는 화면에 보이는 지금 달
// TODO(REL-API-006): 새로고침하면 귀가 가능 여부(returnAvailable)를 알 수 있는 조회가 없다.
// 그때는 '다음 달'을 눌러 RUNAWAY_RETURN_REQUIRED를 받으면 복귀 장면으로 넘어간다.
export async function advanceRunawayMonth({ gameId, key, fromYear, fromMonth }) {
  const { data } = await client.post(
    `/v1/games/${gameId}/runaway/month-advances`,
    { fromYear, fromMonth },
    { headers: { 'Idempotency-Key': key } },
  )
  return data
}

// REL-API-005: 가출 기간이 끝난 딸을 다시 맞이한다. 본문은 보내지 않는다.
export async function returnFromRunaway({ gameId, key }) {
  const { data } = await client.post(`/v1/games/${gameId}/runaway/return`, undefined, {
    headers: { 'Idempotency-Key': key },
  })
  return data
}
