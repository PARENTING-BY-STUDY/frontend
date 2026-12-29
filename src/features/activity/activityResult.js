// ACT-API-011의 result를 행동 결과 화면이 받는 모양으로 바꾼다.
export function resultStateOf(result) {
  if (!result) return {}
  return {
    deltas: {
      affection: result.affectionDelta,
      knowledge: result.knowledgeDelta,
      logic: result.logicDelta,
      agility: result.agilityDelta,
      sensitivity: result.sensitivityDelta,
      stress: result.stressDelta,
    },
    perfectBonus: result.perfectBonusAwarded,
  }
}

export const resultPath = (slotId) => `/activity/result?slot=${slotId}`
