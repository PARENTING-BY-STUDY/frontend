import { useRef } from 'react'
import Daughter from '../../../components/Daughter'
import Icon from '../../../components/Icon'
import Paper from '../../../components/Paper'
import SpeechBubble from '../../../components/SpeechBubble'
import { ACTIVITIES } from '../../../constants/game'
import styles from './StudySheet.module.css'

const DAUGHTER_X = 1620

// 학습 화면 공통 틀: 왼쪽 종이(제목, 진행 점, 도구)와 오른쪽 딸.
// dots: 칸마다 'good' | 'bad' | 'now' | ''
// speech, effect: { id, text }. 같은 글을 다시 띄우려면 id를 바꾼다. effect.bad면 붉은 글자
export default function StudySheet({ type, age, dots, tools, speech, effect, children }) {
  const figureRef = useRef(null)
  const { name, icon } = ACTIVITIES[type]
  return (
    <>
      <Paper className={styles.sheet}>
        <div className={styles.top}>
          <h2 className={styles.title}>
            <Icon id={icon} />
            {name}
          </h2>
          <div className={styles.dots}>
            {dots.map((state, i) => (
              <i key={i} className={styles[state]} />
            ))}
          </div>
          {tools}
        </div>
        {children}
        {effect && (
          <span
            key={effect.id}
            className={`${styles.effect} ${effect.bad ? styles.loss : ''}`}
            role="status"
          >
            {effect.text}
          </span>
        )}
      </Paper>
      <Daughter ref={figureRef} x={DAUGHTER_X} age={age} />
      {speech && <SpeechBubble key={speech.id} text={speech.text} figureRef={figureRef} />}
    </>
  )
}
