import { useEffect, useState } from 'react'
import Badge from '../../../components/Badge'
import Dialog from '../../../components/Dialog'
import Icon from '../../../components/Icon'
import { useHintCount, useOpenHint } from '../hooks/useHint'
import { useQuizPlay } from '../hooks/useQuizPlay'
import Candles from './Candles'
import HintButton from './HintButton'
import HintNote from './HintNote'
import StudySheet from './StudySheet'

const RULES = {
  TRUE_FALSE: { count: 3, candles: true, hello: '빨리빨리! 준비됐어.' },
  MULTIPLE_CHOICE: { count: 3, candles: true, hello: '보기 잘 보고 고를게.' },
  SUBJECTIVE: { count: 1, candles: false, hello: '생각하면서 써 볼게.' },
}
const RIGHT = ['맞았다!', '역시!', '이건 알지~']
const WRONG = ['앗, 틀렸다…', '헷갈렸어.', '다음엔 맞힐게.']
const HEADACHE_STRESS = 140
const HEADACHE_MS = 900

const reaction = (correct, index) => (correct ? RIGHT : WRONG)[index % 3]
const signed = (value) => (value > 0 ? `+${value}` : value)

export default function QuizPlay({ type, Body, gameId, slotId, daughter, initialStress, initial }) {
  const { count, candles, hello } = RULES[type]
  const quiz = useQuizPlay({ gameId, slotId, type, initial })
  const hintCount = useHintCount(true)
  const openHint = useOpenHint()
  const [soldOut, setSoldOut] = useState(false)
  const [headache, setHeadache] = useState(false)
  const { question, index, marks, feedback, hintUsed } = quiz
  const hint = openHint.data?.questionId === question.questionId ? openHint.data : null

  const startedTired = useState(initialStress >= HEADACHE_STRESS)[0]
  useEffect(() => {
    if (!candles || !startedTired) return undefined
    const timer = setTimeout(() => setHeadache(true), HEADACHE_MS)
    return () => clearTimeout(timer)
  }, [candles, startedTired])

  const askHint = () =>
    openHint.mutate(
      { gameId, attemptId: initial.attemptId, questionId: question.questionId, key: crypto.randomUUID() },
      {
        onSuccess: quiz.recordHint,
        onError: (error) => setSoldOut(error.businessCode === 'HINT_NOT_AVAILABLE'),
      },
    )

  const perfect =
    candles && !hintUsed && Array.from({ length: count }, (_, i) => marks[i]).every((mark) => mark === true)

  const speechText = () => {
    if (feedback && !feedback.ungradable) {
      if (perfect) return '하나도 안 틀렸다!'
      return reaction(feedback.correct, index)
    }
    if (hint) return '아, 노트에 써 둔 거다!'
    // 다음 문항으로 넘어가도 앞 문항의 말은 저절로 사라질 때까지 둔다.
    if (index > initial.index) return reaction(marks[index - 1], index - 1)
    return headache ? '머리가 지끈거려… 집중이 안 돼.' : hello
  }
  const text = speechText()
  const speechIndex = feedback || hint || index === initial.index ? index : index - 1

  const dots = Array.from({ length: count }, (_, i) => {
    if (typeof marks[i] === 'boolean') return marks[i] ? 'good' : 'bad'
    return i === index && !feedback ? 'now' : ''
  })

  return (
    <>
      <StudySheet
        type={type}
        age={daughter.age}
        dots={dots}
        tools={
          <>
            {candles && <Candles count={count} marks={marks} hintUsed={hintUsed} />}
            <HintButton
              count={hintCount}
              disabled={hint !== null || quiz.locked || openHint.isPending}
              onClick={askHint}
            />
          </>
        }
        speech={{ id: `${speechIndex}-${text}`, text }}
        effect={
          feedback?.stressDelta
            ? {
                id: index,
                text: `스트레스 ${signed(feedback.stressDelta)}`,
                bad: feedback.stressDelta > 0,
              }
            : null
        }
      >
        {hint && <HintNote hint={hint} />}
        <Body key={question.questionId} quiz={quiz} paused={soldOut} />
      </StudySheet>
      {soldOut && (
        <Dialog
          title="힌트 소진"
          onClose={() => setSoldOut(false)}
          actions={[
            // 상점은 고도화 기능이라 자리만 둔다.
            {
              label: (
                <>
                  <Icon id="IC-05" size="sm" />
                  상점 <Badge>고도화</Badge>
                </>
              ),
              primary: true,
              'aria-disabled': true,
            },
            { label: '닫기', onClick: () => setSoldOut(false) },
          ]}
        />
      )}
    </>
  )
}
