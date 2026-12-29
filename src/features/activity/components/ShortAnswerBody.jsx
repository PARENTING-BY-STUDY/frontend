import { useEffect, useRef, useState } from 'react'
import Button from '../../../components/Button'
import RetryNotice from '../../../components/RetryNotice'
import { useAnswerStyleStore } from '../store/answerStyleStore'
import AnswerStyleBar from './AnswerStyleBar'
import NextButton from './NextButton'
import question from './Question.module.css'
import styles from './ShortAnswerBody.module.css'
import SourceChip from './SourceChip'

const MAX_LENGTH = 300
// 시안 px를 무대 px로 바꾸는 배율
const STAGE_RATIO = 1.5

export default function ShortAnswerBody({ quiz }) {
  // 채점 서버 장애로 채점을 기다리던 답이면 같은 답과 키로 다시 보낸다.
  const { feedback, retryContext } = quiz
  const [answer, setAnswer] = useState(retryContext?.answer ?? '')
  const answerRef = useRef(null)
  const { font, size } = useAnswerStyleStore()
  const waitingRetry = Boolean(retryContext) && !quiz.locked
  const closed = quiz.locked || waitingRetry

  useEffect(() => answerRef.current.focus(), [])

  const submit = () => {
    if (!closed && answer.trim()) quiz.submit({ answer })
  }
  const retry = () => {
    if (waitingRetry) quiz.submit({ answer: retryContext.answer }, retryContext.idempotencyKey)
    else quiz.retry()
  }

  return (
    <>
      <div className={question.prompt}>{quiz.question.prompt}</div>
      <AnswerStyleBar onChange={() => answerRef.current.focus()} />
      <div>
        <textarea
          ref={answerRef}
          className={styles.answer}
          style={{ '--answer-font': `"${font}"`, '--answer-size': `${size * STAGE_RATIO}px` }}
          aria-label="답"
          maxLength={MAX_LENGTH}
          placeholder="여기에 쓰기"
          value={answer}
          readOnly={closed}
          onChange={(event) => setAnswer(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
            event.preventDefault()
            submit()
          }}
        />
      </div>
      <div className={question.feedback}>
        <span className={styles.count}>
          {answer.length}/{MAX_LENGTH}
        </span>
        <span className={question.spacer} />
        <Button primary disabled={closed || !answer.trim()} onClick={submit}>
          제출
        </Button>
      </div>
      {closed && (
        <div className={styles.grade} role="status">
          {quiz.submitting && '채점 중…'}
          {(quiz.failed || waitingRetry) && <RetryNotice onRetry={retry} />}
          {feedback && (
            <>
              {feedback.ungradable ? (
                '채점할 수 없어 이번 행동을 보상이나 페널티 없이 마쳤어요'
              ) : (
                <b className={feedback.correct ? styles.good : styles.bad}>
                  {feedback.correct ? '정답' : '오답'}
                </b>
              )}
              {feedback.modelAnswer && (
                <>
                  <br />
                  예시 답: {feedback.modelAnswer} <SourceChip locator={feedback.source?.locator} />
                </>
              )}
              <div className={styles.next}>
                <NextButton onClick={quiz.goNext} />
              </div>
            </>
          )}
        </div>
      )}
    </>
  )
}
