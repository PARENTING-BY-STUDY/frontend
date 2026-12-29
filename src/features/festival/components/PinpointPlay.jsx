import { useState } from 'react'
import Button from '../../../components/Button'
import Icon from '../../../components/Icon'
import Paper from '../../../components/Paper'
import RetryNotice from '../../../components/RetryNotice'
import { locatorText } from '../../../utils/locator'
import { submitPinpoint } from '../api/festivalApi'
import { useMatchPlay } from '../hooks/useMatch'
import { useRoundProgress } from '../hooks/useRoundProgress'
import MatchFrame from './MatchFrame'
import styles from './PinpointPlay.module.css'

const OPENING = { mine: '저 말, 어딘가 틀렸어.', theirs: '내 논리에 빈틈은 없어.', delay: 300 }
const ROUND_COUNT = 3
const SHOW_MS = 1100

const EMPTY_CHOICE = { sentenceId: null, evidenceId: null, openedSource: null }

export default function PinpointPlay({ match }) {
  const { content, contentAt } = match
  const play = useMatchPlay({ match, submit: submitPinpoint, opening: OPENING })
  const { progress, answered, locked } = useRoundProgress({ match, play, showMs: SHOW_MS })
  const [choice, setChoice] = useState({ at: contentAt, ...EMPTY_CHOICE })
  const [objections, setObjections] = useState(0)

  if (choice.at !== contentAt) setChoice({ at: contentAt, ...EMPTY_CHOICE })

  const { sentenceId, evidenceId, openedSource } = choice
  const choose = (changes) => {
    if (!locked) setChoice((current) => ({ ...current, ...changes }))
  }
  const toggleSource = (id) =>
    setChoice((current) => ({ ...current, openedSource: current.openedSource === id ? null : id }))

  const handleAnswered = (response) => {
    if (response.correct) {
      setObjections((count) => count + 1)
      play.say({ mine: '근거는 정리 노트에 다 있어.', theirs: '큭…' })
    } else {
      play.say({ mine: '으, 잘못 짚었어…', theirs: '그 정도로는 날 못 깨.' })
    }
    answered(response)
  }

  const source = content.evidences.find((item) => item.evidenceId === openedSource)?.source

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
              aria-pressed={sentence.sentenceId === sentenceId}
              onClick={() => choose({ sentenceId: sentence.sentenceId })}
            >
              “{sentence.text}”
            </button>
          ))}
        </div>
      </div>
      <div className={styles.section}>근거 · 정리 노트</div>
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
      {source && (
        <Paper className={styles.source}>
          <small>{sourceName(source)}</small>
          {source.sentence}
        </Paper>
      )}
      <div className={styles.actions}>
        {play.failed && <RetryNotice onRetry={() => play.retry(handleAnswered)} />}
        <Button
          primary
          disabled={sentenceId === null || evidenceId === null || locked}
          onClick={() =>
            play.answer({ problemId: content.problemId, sentenceId, evidenceId }, handleAnswered)
          }
        >
          반박
        </Button>
      </div>
      {objections > 0 && (
        <div key={objections} className={styles.objection}>
          반박!
        </div>
      )}
    </MatchFrame>
  )
}

const sourceName = ({ documentName, locator }) =>
  [documentName, locator && locatorText(locator)].filter(Boolean).join(' · ')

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
