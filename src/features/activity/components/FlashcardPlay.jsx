import Button from '../../../components/Button'
import Icon from '../../../components/Icon'
import RetryNotice from '../../../components/RetryNotice'
import { useFlashcardPlay } from '../hooks/useFlashcards'
import styles from './FlashcardPlay.module.css'
import SourceChip from './SourceChip'
import StudySheet from './StudySheet'

const HELLO = '카드 넘겨 볼게!'
const SPEECH = {
  PASS: ['이건 알아!', '다 외웠지~', '쉽다!'],
  SAVE: ['노트에 끼워 둘게.', '이건 다시 볼래.', '나중에 또 볼래.'],
}

// 카드 한 장에 위 용어, 아래 뜻을 함께 보여 준다. 채점은 없다.
export default function FlashcardPlay({ gameId, slotId, cards, age }) {
  const play = useFlashcardPlay({ gameId, slotId, cards })
  const { index, decisions } = play
  const { term, meaning, source } = cards[index]
  const last = decisions.length - 1
  const text = last < 0 ? HELLO : SPEECH[decisions[last]][last % 3]

  return (
    <StudySheet
      type="FLASHCARD"
      age={age}
      dots={cards.map((_, i) => (decisions[i] ? 'good' : i === index ? 'now' : ''))}
      speech={{ id: decisions.length, text }}
    >
      <div className={styles.card}>
        <div className={styles.term}>{term}</div>
        <div className={styles.meaning}>
          {meaning}
          <SourceChip locator={source?.locator} />
        </div>
      </div>
      <div className={styles.actions}>
        <span className={`tip ${styles.pass}`} data-tip="통과">
          <Button onClick={() => play.decide('PASS')}>
            <Icon id="IC-109" size="sm" />
            통과
          </Button>
        </span>
        <span className="tip" data-tip="보관 · 정리 노트 보관함으로">
          <Button onClick={() => play.decide('SAVE')}>
            <Icon id="IC-110" size="sm" />
            보관
          </Button>
        </span>
      </div>
      {play.failed && (
        <div className={styles.retry} role="alert">
          <RetryNotice onRetry={play.retry} />
        </div>
      )}
    </StudySheet>
  )
}
