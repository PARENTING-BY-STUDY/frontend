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
const SHOW_MS = 900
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
  const { progress, answered, locked } = useRoundProgress({ match, play, showMs: SHOW_MS })

  const parts = readTemplate(content.template)
  const slots = parts.flatMap(({ slot }) => (slot ? [slot] : []))
  const empty = { at: contentAt, placed: {}, current: slots[0] }
  const [filled, setFilled] = useState(empty)
  if (filled.at !== contentAt) setFilled(empty)

  const { placed, current } = filled
  const textOf = (chipId) => content.chips.find((chip) => chip.chipId === chipId)?.text
  const used = new Set(Object.values(placed))

  // 칩을 놓으면 남은 빈칸으로 옮겨 간다.
  const place = (chipId) => {
    const next = { ...placed, [current]: chipId }
    setFilled({ ...filled, placed: next, current: slots.find((slot) => !next[slot]) ?? current })
  }

  const handleAnswered = (response) => {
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
      <div className={styles.actions}>
        {play.failed && <RetryNotice onRetry={() => play.retry(handleAnswered)} />}
        <LinkButton disabled={locked} onClick={() => setFilled(empty)}>
          다시
        </LinkButton>
        <Button primary disabled={locked || slots.some((slot) => !placed[slot])} onClick={submit}>
          확인
        </Button>
      </div>
    </MatchFrame>
  )
}
