import { useAnswerStyleStore } from '../store/answerStyleStore'
import styles from './AnswerStyleBar.module.css'

const FONTS = [
  { family: 'Gaegu', name: '개구' },
  { family: 'Hi Melody', name: '하이멜로디' },
  { family: 'Nanum Pen Script', name: '나눔펜' },
]
const STEP = 2

// 답안 글씨체와 크기 고르기. onChange는 고른 뒤 답 칸으로 돌아갈 때 쓴다.
export default function AnswerStyleBar({ onChange }) {
  const { font, size, setFont, resize } = useAnswerStyleStore()
  const pick = (change) => () => {
    change()
    onChange()
  }
  return (
    <div className={styles.bar}>
      {FONTS.map(({ family, name }) => (
        <button
          key={family}
          type="button"
          className={`tip ${styles.font}`}
          data-tip="글씨체"
          style={{ fontFamily: `"${family}", cursive` }}
          aria-pressed={font === family}
          onClick={pick(() => setFont(family))}
        >
          {name}
        </button>
      ))}
      <button
        type="button"
        className="tip"
        data-tip="글씨 작게"
        aria-label="글씨 작게"
        onClick={pick(() => resize(-STEP))}
      >
        가−
      </button>
      <span className={styles.size}>{size}px</span>
      <button
        type="button"
        className="tip"
        data-tip="글씨 크게"
        aria-label="글씨 크게"
        onClick={pick(() => resize(STEP))}
      >
        가+
      </button>
    </div>
  )
}
