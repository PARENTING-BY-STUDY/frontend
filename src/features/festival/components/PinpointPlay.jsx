import { useState } from 'react'
import Button from '../../../components/Button'
import Icon from '../../../components/Icon'
import RetryNotice from '../../../components/RetryNotice'
import { locatorText } from '../../../utils/locator'
import { submitPinpoint } from '../api/festivalApi'
import { useMatchPlay } from '../hooks/useMatch'
import { useRoundProgress } from '../hooks/useRoundProgress'
import MatchFrame from './MatchFrame'
import styles from './PinpointPlay.module.css'

const OPENING = { mine: '저 말, 어딘가 틀렸어.', theirs: '내 논리에 빈틈은 없어.', delay: 300 }
const ROUND_COUNT = 3

// answer: 채점 뒤 서버가 알려 준 정답(틀린 문장, 반박 근거, 해설). 답하기 전에는 null
const EMPTY_CHOICE = { sentenceId: null, evidenceId: null, openedSource: null, answer: null }

export default function PinpointPlay({ match }) {
  const { content, contentAt } = match
  const play = useMatchPlay({ match, submit: submitPinpoint, opening: OPENING })
  // showMs를 주지 않아 해설을 다 읽고 버튼을 눌러야 다음으로 넘어간다.
  const { progress, answered, goNext, waiting, last, locked } = useRoundProgress({ match, play })
  const [choice, setChoice] = useState({ at: contentAt, ...EMPTY_CHOICE })
  const [objections, setObjections] = useState(0)

  if (choice.at !== contentAt) setChoice({ at: contentAt, ...EMPTY_CHOICE })

  const { sentenceId, evidenceId, openedSource, answer } = choice
  const choose = (changes) => {
    if (!locked) setChoice((current) => ({ ...current, ...changes }))
  }
  const toggleSource = (id) =>
    setChoice((current) => ({ ...current, openedSource: current.openedSource === id ? null : id }))

  const handleAnswered = (response) => {
    // 맞든 틀리든 정답과 해설을 보여 준다. (FES-API-003)
    setChoice((current) => ({ ...current, answer: response.answer }))
    if (response.correct) {
      setObjections((count) => count + 1)
      play.say({ mine: '근거는 정리 노트에 다 있어.', theirs: '큭…' })
    } else {
      play.say({ mine: '으, 잘못 짚었어…', theirs: '그 정도로는 날 못 깨.' })
    }
    answered(response)
  }

  const source = content.evidences.find((item) => item.evidenceId === openedSource)?.source
  // 근거를 잘못 골랐을 때만 정답 옆에 함께 보여 준다.
  const missedEvidence =
    answer && answer.evidenceId !== evidenceId
      ? content.evidences.find((item) => item.evidenceId === evidenceId)
      : null

  return (
    <MatchFrame
      eventType="PINPOINT"
      match={match}
      play={play}
      score={progress}
      counter={`${progress.no} / ${ROUND_COUNT}`}
    >
      <div className={styles.claim}>
        <small>{match.rival.name}의 주장</small>
        <div className={styles.sentences}>
          {content.sentences.map((sentence) => (
            <button
              key={sentence.sentenceId}
              type="button"
              className={styles.sentence}
              data-answer={sentence.sentenceId === answer?.sentenceId || undefined}
              aria-pressed={sentence.sentenceId === sentenceId}
              onClick={() => choose({ sentenceId: sentence.sentenceId })}
            >
              “{sentence.text}”
            </button>
          ))}
        </div>
      </div>
      <div className={styles.section}>
        {answer ? '정답과 해설' : '근거 · 정리 노트'}
        {/* 아직 고르지 않은 것을 알려 반박 버튼이 꺼진 까닭을 알 수 있게 한다. 원문을 펼쳐도 가려지지 않는 자리다. */}
        {!answer && !locked && (
          <span className={styles.guide}>{guideText(sentenceId, evidenceId)}</span>
        )}
      </div>
      {/* 경기판 높이가 정해져 있어, 채점 뒤에는 근거 칸이 있던 자리에 정답과 해설을 보여 준다. */}
      {answer ? (
        <AnswerNote answer={answer} missedEvidence={missedEvidence} />
      ) : (
        <div className={styles.evidences}>
          {content.evidences.map((evidence) => (
            <EvidenceCard
              key={evidence.evidenceId}
              evidence={evidence}
              selected={evidence.evidenceId === evidenceId}
              sourceOpened={evidence.evidenceId === openedSource}
              onSelect={() => choose({ evidenceId: evidence.evidenceId })}
              onToggleSource={() => toggleSource(evidence.evidenceId)}
            />
          ))}
        </div>
      )}
      <div className={styles.actions}>
        {/* 원문을 버튼 왼쪽에 펼친다. 버튼 위에 펼치면 버튼이 경기판 밖으로 밀려난다. */}
        {!answer && source && (
          <div className={styles.source} role="status" tabIndex={0}>
            <small>{sourceName(source)}</small>
            {source.sentence}
          </div>
        )}
        {play.failed && <RetryNotice onRetry={() => play.retry(handleAnswered)} />}
        {/* 채점이 끝나면 반박 버튼 자리에 다음으로 넘어가는 버튼을 둔다. */}
        {waiting ? (
          <Button primary onClick={goNext}>
            {last ? '승패 보기' : '다음 문제'}
          </Button>
        ) : (
          <Button
            primary
            disabled={sentenceId === null || evidenceId === null || locked}
            onClick={() =>
              play.answer({ problemId: content.problemId, sentenceId, evidenceId }, handleAnswered)
            }
          >
            반박
          </Button>
        )}
      </div>
      {objections > 0 && (
        <div key={objections} className={styles.objection}>
          반박!
        </div>
      )}
    </MatchFrame>
  )
}

// 주장과 근거 중 아직 고르지 않은 것을 안내한다. 둘 다 골랐으면 빈 글이다.
const guideText = (sentenceId, evidenceId) => {
  if (sentenceId === null && evidenceId === null) return '틀린 주장과 근거를 하나씩 골라 주세요.'
  if (sentenceId === null) return '틀린 주장도 하나 골라 주세요.'
  if (evidenceId === null) return '반박할 근거도 하나 골라 주세요.'
  return ''
}

const sourceName = ({ documentName, locator }) =>
  [documentName, locator && locatorText(locator)].filter(Boolean).join(' · ')

// 채점 뒤에 보여 주는 정답 근거와 해설. 해설이 비어 있으면 근거만 보여 준다.
// missedEvidence: 잘못 고른 근거. 근거를 맞혔으면 null
function AnswerNote({ answer, missedEvidence }) {
  const { evidence, explanation } = answer
  return (
    // 글이 길면 이 칸 안에서만 스크롤한다. 키보드로도 내릴 수 있게 포커스를 받는다.
    <div className={styles.note} role="status" tabIndex={0}>
      <div>
        <small>정답 근거 · {sourceName(evidence.source)}</small>
        <p>{evidence.excerpt}</p>
      </div>
      {explanation && (
        <div>
          <small>해설</small>
          <p>{explanation}</p>
        </div>
      )}
      {missedEvidence && (
        <div>
          <small>내가 고른 근거</small>
          <p>{missedEvidence.excerpt}</p>
        </div>
      )}
    </div>
  )
}

function EvidenceCard({ evidence, selected, sourceOpened, onSelect, onToggleSource }) {
  const { excerpt, source } = evidence
  return (
    <div className={styles.evidence} data-selected={selected || undefined}>
      <button
        type="button"
        className={styles.pick}
        aria-pressed={selected}
        aria-label={excerpt}
        onClick={onSelect}
      />
      <Icon id="IC-30" />
      <span>
        <small>
          {excerpt}
          {source && (
            <>
              {' · '}
              {/* 긴 자료명이 글처럼 줄바꿈되도록 button 대신 span을 쓴다. */}
              <span
                role="button"
                tabIndex={0}
                className={styles.link}
                aria-expanded={sourceOpened}
                onClick={onToggleSource}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' && event.key !== ' ') return
                  event.preventDefault()
                  onToggleSource()
                }}
              >
                {sourceName(source)}
              </span>
            </>
          )}
        </small>
      </span>
    </div>
  )
}
