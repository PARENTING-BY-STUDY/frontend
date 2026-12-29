const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

export const linesOf = (marks) => LINES.filter((line) => line.every((cell) => marks.includes(cell)))
// 완성한 줄에 든 칸 번호
export const cellsInLines = (marks) => new Set(linesOf(marks).flat())
