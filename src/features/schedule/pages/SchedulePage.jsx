import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import Button from '../../../components/Button'
import Daughter from '../../../components/Daughter'
import Dialog from '../../../components/Dialog'
import Icon from '../../../components/Icon'
import LinkButton from '../../../components/LinkButton'
import Loading from '../../../components/Loading'
import RetryNotice from '../../../components/RetryNotice'
import SpeechBubble from '../../../components/SpeechBubble'
import { ACTIVITIES, EMOTIONS } from '../../../constants/game'
import { useDocuments, useGame } from '../../../hooks/useGame'
import { HINTS, subtopicTitle, YEARLY_COUNTS } from '../api/scheduleMock'
import { stampDuration } from '../calendarDays'
import Calendar from '../components/Calendar'
import SubjectBookmarks from '../components/SubjectBookmarks'
import { useSaveSchedule } from '../hooks/useSchedule'
import { saveStart } from '../startSnapshot'
import { toSubjects } from '../subjects'
import styles from './SchedulePage.module.css'

const PERIODS = ['1~10일', '11~20일', '21~31일']
const EMPTY_PLAN = [null, null, null]
const CONTINUE_MS = 900
const NO_BONUS_STRESS = 140

const LINES = {
  FLASHCARD: (name) => `${name} 카드 공부? 좋아!`,
  TRUE_FALSE: (name) => `${name} O/X? 빨리빨리 해야겠다!`,
  MULTIPLE_CHOICE: (name) => `${name} 4지선다, 자신 있어!`,
  SUBJECTIVE: (name) => `${name} 주관식… 머리 좀 써야겠네.`,
  REST: () => '와, 쉬는 날!',
}

const titleOf = ({ name, no }) => subtopicTitle(name, no)

export default function SchedulePage() {
  const navigate = useNavigate()
  const { gameId, game, noGame, isLoading, error, refetch } = useGame()
  const documents = useDocuments()

  if (noGame) return <Navigate to="/title" replace />
  if ((error && !game) || (documents.error && !documents.data)) {
    const retry = () => {
      if (error) refetch()
      if (documents.error) documents.refetch()
    }
    return (
      <Dialog
        title="연결 문제"
        actions={[
          { label: '다시 시도', primary: true, onClick: retry },
          { label: '타이틀로', onClick: () => navigate('/title') },
        ]}
      />
    )
  }
  if (isLoading || !game || !documents.data) return <Loading />
  if (game.ending || game.month === 10) return <Navigate to="/main" replace />
  return (
    <MonthPlan
      key={`${game.year}-${game.month}`}
      gameId={gameId}
      game={game}
      subjects={toSubjects(documents.data.documents, game)}
    />
  )
}

const planOf = (slots) =>
  slots ? slots.map(({ activityType, documentId }) => ({ activityType, documentId })) : EMPTY_PLAN

function MonthPlan({ gameId, game, subjects }) {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const daughterRef = useRef(null)
  const save = useSaveSchedule()
  const saved = game.schedule?.slots.length === 3 ? game.schedule.slots : null

  const [draft, setDraft] = useState(null) // 저장하지 않은 편성
  const [stamping, setStamping] = useState(null)
  const [selectedId, setSelectedId] = useState(
    () => (subjects.find(({ state }) => state === 'learning') ?? subjects[0])?.id ?? null,
  )
  const [line, setLine] = useState(() => ({
    id: 0,
    text: saved ? '' : '이번 달엔 뭐 할까, 아빠?',
  }))

  const { year, month, daughter, stats, runaway } = game
  // 첫 칸을 시작하면 그 달 편성은 서버가 잠근다.
  const locked = saved?.some(({ status }) => status !== 'NOT_STARTED') ?? false
  const plan = locked ? planOf(saved) : (draft ?? planOf(saved))
  const doneCount = saved?.filter(({ status }) => status === 'COMPLETED').length ?? 0
  const full = plan.every(Boolean)
  const busy = stamping !== null || save.isPending
  const editable = !locked && !busy && !runaway
  const subject = subjects.find(({ id }) => id === selectedId)
  const subjectOf = (slot) => subjects.find(({ id }) => id === slot?.documentId)
  const canStart = full && !busy && !runaway && doneCount < 3

  const say = (text) => setLine(({ id }) => ({ id: id + 1, text }))

  useEffect(() => {
    if (stamping === null) return undefined
    const timer = setTimeout(() => setStamping(null), stampDuration(month, stamping))
    return () => clearTimeout(timer)
  }, [stamping, month])

  const pickSubject = (next) => {
    if (busy) return
    if (next.state === 'processing') say('그 자료는 아직 읽는 중이야.')
    else if (next.state === 'locked') navigate('/settings')
    else if (next.state === 'finished') navigate('/documents?from=schedule')
    else {
      setSelectedId(next.id)
      say(`${next.name}? 지금 ${titleOf(next)} 배우는 중이야!`)
    }
  }

  const pickActivity = (activityType) => {
    const block = plan.findIndex((slot) => !slot)
    if (!editable || block < 0) return
    const rest = activityType === 'REST'
    if (!rest && !subject) return
    if (!rest && subject.state !== 'learning') {
      say(subject.state === 'locked' ? '그 과목은 지금 잠겨 있어.' : '그 과목은 아직 시작 안 했어!')
      return
    }
    setDraft(plan.with(block, { activityType, documentId: rest ? null : subject.id }))
    setStamping(block)
    say(LINES[activityType](subject?.name))
  }

  const goTo = (slots) => {
    const slot = slots.find(({ status }) => status !== 'COMPLETED')
    if (!slot) return
    saveStart(game, slot)
    navigate(`${ACTIVITIES[slot.activityType].path}?slot=${slot.slotId}`)
  }
  const send = (variables) => save.mutate(variables, { onSuccess: ({ slots }) => goTo(slots) })
  const start = () => {
    if (!canStart) return
    if (locked || (saved && !draft)) {
      goTo(saved)
      return
    }
    send({
      gameId,
      year,
      month,
      slots: plan.map(({ activityType, documentId }, index) => ({
        position: index + 1,
        activityType,
        ...(documentId && { documentId }),
      })),
      requestKey: crypto.randomUUID(),
    })
  }

  const startRef = useRef(start)
  useEffect(() => {
    startRef.current = start
  })
  const continuing = params.get('continue') === '1'
  useEffect(() => {
    if (!continuing) return undefined
    const timer = setTimeout(() => startRef.current(), CONTINUE_MS)
    return () => clearTimeout(timer)
  }, [continuing])

  const leave = () => {
    if (!busy) navigate('/main')
  }

  return (
    <section
      className={styles.screen}
      aria-label="달력 편성"
      onClick={(event) => {
        if (event.target === event.currentTarget) leave()
      }}
      onKeyDown={(event) => event.key === 'Escape' && leave()}
    >
      <div className={styles.book} data-bubble-avoid="">
        <SubjectBookmarks
          subjects={subjects}
          selectedId={selectedId}
          titleOf={titleOf}
          onSelect={pickSubject}
          onAdd={() => navigate('/documents?from=schedule')}
        />
        <div className={styles.page}>
          <h2 className={styles.heading}>행동</h2>
          <div className={styles.activities}>
            {Object.entries(ACTIVITIES).map(([type, { name, kind, icon, yearly }]) => (
              <button
                key={type}
                type="button"
                className={`tip ${styles.activity}`}
                data-tip={name}
                disabled={!editable || full}
                onClick={() => pickActivity(type)}
              >
                <Icon id={icon} />
                <span>
                  <b>{name}</b>
                  <small>{kind}</small>
                </span>
                <span className={styles.count}>
                  {YEARLY_COUNTS[type]}/{yearly}
                </span>
              </button>
            ))}
          </div>
          <div className={styles.hint}>
            <Icon id="IC-31" size="sm" />
            힌트{' '}
            <span>
              {HINTS.remaining}/{HINTS.max}
            </span>
          </div>
          {stats.stress >= NO_BONUS_STRESS && (
            <div className={styles.warning}>스트레스 140 이상: 만점 보너스 없음</div>
          )}
        </div>
        <div className={styles.page}>
          <div className={styles.month}>
            <b>{month}월</b>
            <span>
              {year}년차
              {subject && (
                <>
                  {' · '}
                  <strong style={{ color: subject.color }}>{subject.name}</strong> {subject.no}.{' '}
                  {titleOf(subject)}
                </>
              )}
            </span>
          </div>
          <Calendar
            month={month}
            plan={plan.map((slot) => slot && { ...slot, subject: subjectOf(slot) })}
            doneCount={doneCount}
            current={doneCount}
            stamping={stamping}
            editable={editable}
            onClear={(block) => setDraft(plan.with(block, null))}
          />
          <div className={styles.periods}>
            {plan.map((slot, index) => {
              const slotSubject = subjectOf(slot)
              return (
                <span key={PERIODS[index]} className={slot ? styles.filled : undefined}>
                  {slotSubject && (
                    <>
                      <i style={{ background: slotSubject.color }} />
                      {slotSubject.name}
                    </>
                  )}
                  {slot && <Icon id={ACTIVITIES[slot.activityType].icon} size="sm" />}
                  {PERIODS[index]}
                  {index < doneCount && ' ✓'}
                </span>
              )
            })}
          </div>
          <div className={styles.actions}>
            {save.isError && <RetryNotice onRetry={() => send(save.variables)} />}
            <LinkButton
              className={editable && plan.some(Boolean) ? '' : styles.hidden}
              onClick={() => setDraft(EMPTY_PLAN)}
            >
              비우기
            </LinkButton>
            <Button primary disabled={!canStart} onClick={start}>
              <Icon id="IC-84" size="sm" />
              {doneCount > 0 && doneCount < 3 ? '이어서' : '시작'}
            </Button>
          </div>
        </div>
      </div>
      <Daughter
        ref={daughterRef}
        x={1665}
        age={daughter.age}
        face={EMOTIONS[game.emotion].face}
      />
      <SpeechBubble key={line.id} text={line.text} figureRef={daughterRef} />
    </section>
  )
}
