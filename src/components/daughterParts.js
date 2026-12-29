// 딸 그림 조립 규격. 모든 파츠는 같은 크기(1013x1552)의 투명 그림이라 그대로 겹치면 맞는다.
const FILES = import.meta.glob('../assets/images/daughter/*/*.webp', {
  eager: true,
  import: 'default',
})

export const PART_WIDTH = 1013
export const PART_HEIGHT = 1552

// top: 그림에서 머리 꼭대기의 위치 비율, height: 무대 높이에 대한 키 비율
const BODIES = {
  12: { top: 287 / PART_HEIGHT, height: 0.75, outfits: ['dress', 'tailored'] },
  14: { top: 158 / PART_HEIGHT, height: 0.82, outfits: ['rose', 'summer', 'trail'] },
  16: { top: 31 / PART_HEIGHT, height: 0.9, outfits: ['dress', 'tailored'] },
}

// 옷장의 옷 → 나이별 의상 파츠. 그 나이에 없는 옷이면 첫 의상을 입힌다.
const WEAR = {
  basic: { 12: 'dress', 14: 'rose', 16: 'dress' },
  summer: { 14: 'summer' },
  trail: { 12: 'tailored', 14: 'trail', 16: 'tailored' },
}

export const HAIRS = ['wave-braid', 'bob', 'pony', 'twin', 'halfup']
export const FACES = ['base', 'happy', 'sad', 'angry']

// 그림은 12~13세, 14~15세, 16~17세 세 벌이다.
export function bodyOf(age) {
  if (age >= 16) return 16
  return age >= 14 ? 14 : 12
}

export const specOf = (age) => BODIES[bodyOf(age)]

// 뒤에서 앞으로: 뒷머리 → 몸 → 타이츠 → 얼굴 → 신발 → 의상 → 가방 → 앞머리
export function layersOf({ age, wear, hair, face, bag }) {
  const body = bodyOf(age)
  const outfit = WEAR[wear]?.[body] ?? BODIES[body].outfits[0]
  return [
    `hair-${hair}-back`,
    `body-${outfit}`,
    body === 14 && outfit === 'rose' && 'tights',
    face === 'base' ? 'head' : `head-${face}`,
    'shoes',
    `outfit-${outfit}`,
    bag && 'accessory-satchel',
    `hair-${hair}-front`,
  ]
    .filter(Boolean)
    .map((name) => FILES[`../assets/images/daughter/${body}/${name}.webp`])
}
