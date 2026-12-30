import { STAGE_HEIGHT } from '../constants/stage'
import { useDebugStore } from '../store/debugStore'
import { useIsDeveloper } from '../utils/developer'
import { layersOf, PART_HEIGHT, PART_WIDTH, specOf } from './daughterParts'
import styles from './Daughter.module.css'

// 발끝이 닿는 세로 위치(시안 748의 1.5배)
const FLOOR = 1122

// 딸 전신. x는 무대 좌표에서 몸 가운데의 가로 위치
// wear: 'basic' | 'summer' | 'trail', hair·face는 daughterParts.js의 HAIRS·FACES
export default function Daughter({
  x,
  age,
  wear = 'basic',
  hair = 'wave-braid',
  face = 'base',
  bag = true,
  className = '',
  style,
  ref,
}) {
  const developer = useIsDeveloper()
  const look = useDebugStore((state) => state.look)
  const usePreview = import.meta.env.DEV && developer

  const shownAge = usePreview && look.age !== null ? look.age : age
  const shownWear = usePreview && look.wear !== null ? look.wear : wear
  const shownHair = usePreview && look.hair !== null ? look.hair : hair
  const shownFace = usePreview && look.face !== null ? look.face : face
  const shownBag = usePreview && look.bag !== null ? look.bag : bag

  const { top, height: bodyRatio } = specOf(shownAge)
  const scale = (STAGE_HEIGHT * bodyRatio) / (PART_HEIGHT * (1 - top))
  const width = PART_WIDTH * scale
  const height = PART_HEIGHT * scale

  return (
    <div
      ref={ref}
      className={`${styles.daughter} ${className}`}
      style={{ left: x - width / 2, top: FLOOR - height, width, height, ...style }}
    >
      {layersOf({
        age: shownAge,
        wear: shownWear,
        hair: shownHair,
        face: shownFace,
        bag: shownBag,
      }).map((src) => (
        <img key={src} src={src} alt="" />
      ))}
    </div>
  )
}
