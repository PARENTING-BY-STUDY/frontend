import { useEffect, useState } from 'react'
import { useQuizPlay } from '../hooks/useQuizPlay'
import Candles from './Candles'
import HintButton from './HintButton'
import StudySheet from './StudySheet'
import { pace } from '../../../store/paceStore'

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
  const [headache, setHeadache] = useState(false)
  const { question, index, marks, feedback } = quiz

  const startedTired = useState(initialStress >= HEADACHE_STRESS)[0]
  useEffect(() => {
    if (!candles || !startedTired) return undefined
    const timer = setTimeout(() => setHeadache(true), pace(HEADACHE_MS))
    return () => clearTimeout(timer)
  }, [candles, startedTired])

  const perfect =
    candles && Array.from({ length: count }, (_, i) => marks[i]).every((mark) => mark === true)

  const speechText = () => {
    if (feedback && !feedback.ungradable) {
      if (perfect) return '하나도 안 틀렸다!'
      return reaction(feedback.correct, index)
    }
    // 다음 문항으로 넘어가도 앞 문항의 말은 저절로 사라질 때까지 둔다.
    if (index > initial.index) return reaction(marks[index - 1], index - 1)
    return headache ? '머리가 지끈거려… 집중이 안 돼.' : hello
  }
  const text = speechText()
  const speechIndex = feedback || index === initial.index ? index : index - 1

  const dots = Array.from({ length: count }, (_, i) => {
    if (typeof marks[i] === 'boolean') return marks[i] ? 'good' : 'bad'
    return i === index && !feedback ? 'now' : ''
  })

  return (
    <StudySheet
      type={type}
      age={daughter.age}
      dots={dots}
      tools={
        <>
          {candles && <Candles count={count} marks={marks} hintUsed={false} />}
          <HintButton />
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
      <Body key={question.questionId} quiz={quiz} />
    </StudySheet>
  )
}
