export const DAY_STEP_MS = 70 // 하루마다 도장이 찍히는 간격
export const STAMP_MS = 300

export const lastDayOf = (month) => (month === 2 ? 28 : [4, 6, 9, 11].includes(month) ? 30 : 31)
export const blockOf = (day) => (day <= 10 ? 0 : day <= 20 ? 1 : 2)

// 한 묶음(0~2)의 도장이 다 찍힐 때까지 걸리는 시간
export function stampDuration(month, block) {
  const days = block === 2 ? lastDayOf(month) - 20 : 10
  return (days - 1) * DAY_STEP_MS + STAMP_MS + 200
}
