import RetryNotice from '../../../components/RetryNotice'
import { useAutoNext } from '../hooks/useAutoNext'
import { useKeyPress } from '../hooks/useKeyPress'
import styles from './MultipleChoiceBody.module.css'
import question from './Question.module.css'
import SourceChip from './SourceChip'
import Verdict from './Verdict'

export default function MultipleChoiceBody({ quiz, paused }) {
  const { feedback, locked } = quiz
  const { prompt, choices } = quiz.question
  const picked = quiz.answered?.choiceId
  useAutoNext(quiz)

  useKeyPress((code) => {
    const choice = choices[Number(/^(?:Digit|Numpad)([1-4])$/.exec(code)?.[1]) - 1]
    if (choice) quiz.submit({ choiceId: choice.choiceId })
  }, !paused)

  // 고른 보기의 정오만 표시하고, 정답 보기는 응답에 있을 때만 표시한다.
  const markOf = (choiceId) => {
    if (!feedback) return ''
    if (choiceId === feedback.correctChoiceId) return styles.good
    if (choiceId !== picked) return ''
    return feedback.correct ? styles.good : styles.bad
  }

  return (
    <>
      <div className={question.prompt}>{prompt}</div>
      <div className={styles.choices}>
        {choices.map(({ choiceId, text }, i) => (
          <button
            key={choiceId}
            type="button"
            className={markOf(choiceId)}
            disabled={locked}
            onClick={() => quiz.submit({ choiceId })}
          >
            <kbd>{i + 1}</kbd>
            {text}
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
