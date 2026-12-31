import { Fragment, useState } from 'react'
import Button from '../../../components/Button'
import LinkButton from '../../../components/LinkButton'
import RetryNotice from '../../../components/RetryNotice'
import { submitWordPuzzle } from '../api/festivalApi'
import { useMatchPlay } from '../hooks/useMatch'
import { useRoundProgress } from '../hooks/useRoundProgress'
import MatchFrame from './MatchFrame'
import styles from './WordPuzzlePlay.module.css'

const OPENING = { mine: '비유 만들기는 내 특기야.', theirs: '말 꾸미기라면 내가 위야.', delay: 300 }
const ROUND_COUNT = 3
// 답하기 전에 보여 주는 점수 규칙. 딸과 라이벌에게 똑같이 적용된다. (FES-005)
const RULE_GUIDE = '두 칸을 모두 맞히면 +1점, 틀리면 -1점'
const BLANK = /(\[[^\]]*\])/

// '비활성 기체는 [빈칸1]을 막아 주는 [빈칸2]이다.'를 글과 빈칸으로 나눈다.
// 번호가 없는 빈칸은 나온 순서를 번호로 쓴다.
function readTemplate(template) {
  let order = 0
  return template.split(BLANK).map((part) => {
    if (!BLANK.test(part)) return { text: part }
    order += 1
    return { slot: Number(part.match(/\d+/)?.[0] ?? order) }
  })
}

export default function WordPuzzlePlay({ match }) {
  const { content, contentAt } = match
  const play = useMatchPlay({ match, submit: submitWordPuzzle, opening: OPENING })
  // showMs를 주지 않아 결과를 다 읽고 버튼을 눌러야 다음으로 넘어간다. (핀포인트와 같은 방식)
  const { progress, answered, goNext, waiting, last, locked } = useRoundProgress({ match, play })

  const parts = readTemplate(content.template)
  const slots = parts.flatMap(({ slot }) => (slot ? [slot] : []))
  // scoreGuide: 채점 뒤 누가 몇 점을 얻었는지 알려 주는 글. 답하기 전에는 빈 글
  const empty = { at: contentAt, placed: {}, current: slots[0], scoreGuide: '' }
  const [filled, setFilled] = useState(empty)
  if (filled.at !== contentAt) setFilled(empty)

  const { placed, current, scoreGuide } = filled
  const textOf = (chipId) => content.chips.find((chip) => chip.chipId === chipId)?.text
  const used = new Set(Object.values(placed))

  // 칩을 놓으면 남은 빈칸으로 옮겨 간다.
  const place = (chipId) => {
    const next = { ...placed, [current]: chipId }
    setFilled({ ...filled, placed: next, current: slots.find((slot) => !next[slot]) ?? current })
  }

  const handleAnswered = (response) => {
    // 누가 점수를 얻었는지 알려 준다. progress에는 아직 이 문제를 풀기 전 점수가 들어 있다.
    const guide = scoreGuideText({
      daughterName: match.daughter.name,
      rivalName: match.rival.name,
      before: progress,
      response,
    })
    setFilled((state) => ({ ...state, scoreGuide: guide }))
    play.say({
      mine: response.correct ? '이 문장, 심사위원도 고개 끄덕였어.' : '음… 뜻이 좀 이상해졌어.',
    })
    answered(response)
  }
  const submit = () =>
    play.answer(
      {
        puzzleId: content.puzzleId,
        placements: slots.map((slot) => ({ slot, chipId: placed[slot] })),
      },
      handleAnswered,
    )

  return (
    <MatchFrame
      eventType="WORD_PUZZLE"
      match={match}
      play={play}
      score={progress}
      counter={`${progress.no} / ${ROUND_COUNT}`}
    >
      <div className={styles.sentence}>
        {parts.map(({ text, slot }, index) => (
          <Fragment key={index}>
            {text}
            {slot && (
              <button
                type="button"
                className={slot === current ? `${styles.blank} ${styles.current}` : styles.blank}
                aria-label={`빈칸 ${slots.indexOf(slot) + 1}${placed[slot] ? `: ${textOf(placed[slot])}` : ''}`}
                disabled={locked}
                onClick={() => setFilled({ ...filled, current: slot })}
              >
                {textOf(placed[slot]) ?? '\u00a0'}
              </button>
            )}
          </Fragment>
        ))}
      </div>
      <div className={styles.chips}>
        {content.chips.map(({ chipId, text }) => (
          <button
            key={chipId}
            type="button"
            className={styles.chip}
            disabled={used.has(chipId) || locked}
            data-used={used.has(chipId) || undefined}
            onClick={() => place(chipId)}
          >
            {text}
          </button>
        ))}
      </div>
      {/* 답하기 전에는 점수 규칙을, 채점 뒤에는 누가 점수를 얻었는지 보여 준다. 딸의 말이 아니라 화면 안내다. */}
      <p className={styles.guide} role="status">
        {waiting ? scoreGuide : RULE_GUIDE}
      </p>
      <div className={styles.actions}>
        {play.failed && <RetryNotice onRetry={() => play.retry(handleAnswered)} />}
        {/* 채점이 끝나면 '다시'와 '확인' 자리에 다음으로 넘어가는 버튼을 둔다. */}
        {waiting ? (
          <Button primary onClick={goNext}>
            {last ? '승패 보기' : '다음 문제'}
          </Button>
        ) : (
          <>
            <LinkButton disabled={locked} onClick={() => setFilled(empty)}>
              다시
            </LinkButton>
            <Button
              primary
              disabled={locked || slots.some((slot) => !placed[slot])}
              onClick={submit}
            >
              확인
            </Button>
          </>
        )}
      </div>
    </MatchFrame>
  )
}

// 라이벌이 이번 문제를 맞혔는지 알아낸다. 딸과 라이벌은 같은 문제를 따로 풀어 각자 점수를 얻는다.
// 서버가 라이벌의 정답 여부를 따로 알려 주지 않아, 풀기 전과 뒤의 점수를 비교한다.
// before: 이 문제를 풀기 전 점수(my: 딸, opponent: 라이벌)
// 맞혔으면 true, 틀렸으면 false, 점수가 이어지지 않아 알 수 없으면 null
const isRivalCorrect = (before, { correct, match }) => {
  const { wins, losses } = match.score
  // 한 문제를 풀면 맞힌 쪽은 1점이 오르고, 틀린 쪽은 1점이 깎인다.
  const daughterGain = wins - before.my
  const rivalGain = losses - before.opponent
  // 다른 탭에서 이어 하면 풀기 전 점수를 몰라 계산이 어긋날 수 있다. 그때는 판단하지 않는다.
  if (daughterGain !== (correct ? 1 : -1)) return null
  if (rivalGain !== 1 && rivalGain !== -1) return null
  return rivalGain === 1
}

// 채점 뒤 버튼 위에 보여 줄 글
const scoreGuideText = ({ daughterName, rivalName, before, response }) => {
  const { correct, match } = response
  const rivalCorrect = isRivalCorrect(before, response)
  const guides = []
  // 라이벌이 맞혔는지 모를 때(null)는 틀린 안내를 하지 않도록 딸의 결과만 알려 준다.
  if (rivalCorrect === null) guides.push(correct ? '정답' : '오답')
  else if (correct && rivalCorrect) guides.push('둘 다 정답 · 1점씩 획득')
  else if (correct) guides.push(`${daughterName}만 정답 · ${daughterName} +1점, ${rivalName} -1점`)
  else if (rivalCorrect) guides.push(`${rivalName}만 정답 · ${daughterName} -1점, ${rivalName} +1점`)
  else guides.push('둘 다 오답 · 1점씩 감점')
  // 승자가 정해졌는데 점수가 같으면, 왜 이겼는지 알 수 있게 동점 규칙을 덧붙인다.
  if (match.winner && match.score.wins === match.score.losses) guides.push('동점이면 딸이 승리')
  return guides.join(' · ')
}
