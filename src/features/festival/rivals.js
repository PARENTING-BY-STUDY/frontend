const FIGURES = import.meta.glob('../../assets/images/characters/NPC-1[1-7].webp', {
  eager: true,
  import: 'default',
})
const figureOf = (number) => FIGURES[`../../assets/images/characters/NPC-${number}.webp`]

const LINES = {
  11: '네가 상대야? 금방 끝나겠네.',
  12: '책만 본 애한텐 안 져.',
  13: '작년 준우승자다. 길 비켜.',
  14: '…집중해. 봐주지 않아.',
  15: '오늘은 내 날이야!',
  16: '여기서 끝내 줄게.',
  17: '우승은 매년 내 거였어.',
}

// 상대 이름과 그림(NPC-11~17)의 짝. 서버가 이름만 주므로 짝을 바꿀 때는 이 표만 고친다.
const FIGURE_BY_NAME = {
  리안: 11,
  루나: 12,
  아린: 13,
  세라: 14,
  유나: 15,
  노엘: 16,
  미라: 17,
}

// 표에 없는 이름은 첫 번째 그림으로 보여 준다.
export function rivalOf(name) {
  const number = FIGURE_BY_NAME[name] ?? 11
  return { name, image: figureOf(number), line: LINES[number] }
}
