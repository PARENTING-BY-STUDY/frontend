import RetryNotice from '../../../components/RetryNotice'
import { useAutoNext } from '../hooks/useAutoNext'
import { useKeyPress } from '../hooks/useKeyPress'
import OxTimer from './OxTimer'
import question from './Question.module.css'
import SourceChip from './SourceChip'
import styles from './TrueFalseBody.module.css'
import Verdict from './Verdict'

const CHOICES = [
  { label: 'O', value: true, code: 'KeyO' },
  { label: 'X', value: false, code: 'KeyX' },
]

export default function TrueFalseBody({ quiz, paused }) {
  const { feedback, locked } = quiz
  useAutoNext(quiz)

  useKeyPress((code) => {
    const choice = CHOICES.find((item) => item.code === code)
    if (choice) quiz.submit({ answer: choice.value })
  }, !paused)

  return (
    <>
      <OxTimer deadline={quiz.deadline} running={!locked} onExpire={quiz.expire} />
      <div className={question.prompt}>{quiz.question.prompt}</div>
      <div className={styles.choices}>
        {CHOICES.map(({ label, value }) => (
          <button
            key={label}
            type="button"
            className={`${value ? styles.yes : styles.no} ${quiz.answered?.answer === value ? styles.picked : ''}`}
            disabled={locked}
            onClick={() => quiz.submit({ answer: value })}
          >
            {label}
          </button>
        ))}
      </div>
      <div className={question.feedback}>
        {feedback && (
          <>
            <Verdict feedback={feedback} />
            <SourceChip locator={feedback.source?.locator} />
          </>
        )}
        {quiz.failed && <RetryNotice onRetry={quiz.retry} />}
      </div>
    </>
  )
}
