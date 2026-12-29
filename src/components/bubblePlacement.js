import { STAGE_HEIGHT, STAGE_WIDTH } from '../constants/stage'

// 말풍선 그림(SB-01)에서 꼬리 끝의 위치 비율
const TAIL = { x: 0.787, y: 0.963 }
// 그림 윤곽을 읽는 간격(무대 px)
const STEP = 3
const OPAQUE = 128
const EDGE = 6

const overlap = (a, b) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
  Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))

// 화면 좌표를 무대 좌표로 바꾼다.
function stageRect(element, stageBox) {
  const zoom = stageBox.width / STAGE_WIDTH
  const box = element.getBoundingClientRect()
  return {
    left: (box.left - stageBox.left) / zoom,
    top: (box.top - stageBox.top) / zoom,
    right: (box.right - stageBox.left) / zoom,
    bottom: (box.bottom - stageBox.top) / zoom,
  }
}

// 겹쳐 그린 그림의 투명도를 읽어 머리 꼭대기와 좌우 윤곽을 찾는다.
function readFigure(images, stageBox) {
  const columns = STAGE_WIDTH / STEP
  const rows = STAGE_HEIGHT / STEP
  const canvas = document.createElement('canvas')
  canvas.width = columns
  canvas.height = rows
  const context = canvas.getContext('2d', { willReadFrequently: true })
  const area = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity }

  for (const image of images) {
    const box = stageRect(image, stageBox)
    const ratio = Math.min(
      (box.right - box.left) / image.naturalWidth,
      (box.bottom - box.top) / image.naturalHeight,
    )
    const width = image.naturalWidth * ratio
    const height = image.naturalHeight * ratio
    const left = box.left + (box.right - box.left - width) / 2
    const top = box.bottom - height
    context.drawImage(image, left / STEP, top / STEP, width / STEP, height / STEP)
    area.left = Math.min(area.left, left)
    area.right = Math.max(area.right, left + width)
    area.top = Math.min(area.top, top)
    area.bottom = Math.max(area.bottom, box.bottom)
  }

  const pixels = context.getImageData(0, 0, columns, rows).data
  const solid = (x, y) => {
    const column = Math.round(x / STEP)
    const row = Math.round(y / STEP)
    if (column < 0 || row < 0 || column >= columns || row >= rows) return false
    return pixels[(row * columns + column) * 4 + 3] > OPAQUE
  }
  return { area, solid }
}

// 삐친 머리카락은 건너뛰고 머리 덩어리의 꼭대기를 찾는다.
function findHeadTop({ area, solid }) {
  const center = (area.left + area.right) / 2
  const band = (area.right - area.left) * 0.22
  for (let y = Math.max(0, area.top); y < area.bottom; y += STEP) {
    let run = 0
    let longest = 0
    let middle = center
    for (let x = center - band; x <= center + band; x += STEP) {
      run = solid(x, y) ? run + STEP : 0
      if (run > longest) {
        longest = run
        middle = x - run / 2
      }
    }
    if (longest >= band * 0.4) return { x: middle, y, band }
  }
  return null
}

function findEdge(solid, head, y, direction) {
  const limit = head.band * 1.4
  let last = null
  for (let moved = 0; moved <= limit; moved += STEP) {
    const x = head.x + direction * moved
    if (solid(x, y)) last = x
    else if (last !== null && Math.abs(x - last) > STEP * 4) break
  }
  return last
}

// 꼬리 끝이 머리 윤곽에 닿는 자리 중 화면 UI, 얼굴, 무대 밖과 가장 덜 겹치는 곳을 고른다.
// obstacles: [{ element, weight }]
export function placeBubble({ stage, images, obstacles, width, height }) {
  const stageBox = stage.getBoundingClientRect()
  const figure = readFigure(images, stageBox)
  const head = findHeadTop(figure)
  if (!head) return null

  const headHeight = (figure.area.bottom - head.y) * 0.17
  const edgeAt = (ratio, direction) =>
    findEdge(figure.solid, head, head.y + headHeight * ratio, direction)

  const points = [{ x: head.x, y: head.y + 9, side: 'top' }]
  for (const ratio of [0.12, 0.25, 0.4, 0.55]) {
    const y = head.y + headHeight * ratio
    const left = edgeAt(ratio, -1)
    const right = edgeAt(ratio, 1)
    if (left !== null) points.push({ x: left + 12, y, side: 'left' })
    if (right !== null) points.push({ x: right - 12, y, side: 'right' })
  }

  const left = edgeAt(0.5, -1) ?? head.x - head.band * 0.6
  const right = edgeAt(0.5, 1) ?? head.x + head.band * 0.6
  const inset = (right - left) * 0.15
  const chin = head.y + headHeight * 1.05
  const blocked = [
    ...obstacles.map(({ element, weight }) => ({ ...stageRect(element, stageBox), weight })),
    { left: left + inset, top: head.y + headHeight * 0.3, right: right - inset, bottom: chin, weight: 4 },
    { left, top: chin, right, bottom: figure.area.bottom, weight: 1 },
  ]
  const inside = {
    left: EDGE,
    top: EDGE,
    right: STAGE_WIDTH - EDGE,
    bottom: STAGE_HEIGHT - EDGE,
  }

  const candidates = points.flatMap(({ x, y, side }) => {
    const penalty = side === 'top' ? 0 : (y - head.y) * 12
    const top = y - height * TAIL.y
    const spots = []
    if (side !== 'right') spots.push({ left: x - width * TAIL.x, top, mirrored: false, penalty })
    if (side !== 'left') spots.push({ left: x - width * (1 - TAIL.x), top, mirrored: true, penalty })
    return spots
  })

  const costOf = (spot) => {
    const body = {
      left: spot.left + width * 0.07,
      top: spot.top + height * 0.05,
      right: spot.left + width * 0.93,
      bottom: spot.top + height * 0.8,
    }
    const size = (body.right - body.left) * (body.bottom - body.top)
    const outside = (size - overlap(body, inside)) * 4
    return blocked.reduce(
      (sum, rect) => sum + overlap(body, rect) * rect.weight,
      outside + spot.penalty,
    )
  }

  return candidates.reduce((best, spot) => {
    const cost = costOf(spot)
    return best && best.cost <= cost ? best : { ...spot, cost }
  }, null)
}
