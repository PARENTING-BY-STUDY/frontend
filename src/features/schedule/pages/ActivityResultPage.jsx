import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router'
import Button from '../../../components/Button'
import Daughter from '../../../components/Daughter'
import DeltaRows from '../../../components/DeltaRows'
import Dialog from '../../../components/Dialog'
import Icon from '../../../components/Icon'
import Loading from '../../../components/Loading'
import RetryNotice from '../../../components/RetryNotice'
import SpeechBubble from '../../../components/SpeechBubble'
import { ACTIVITIES, EMOTIONS } from '../../../constants/game'
import { useDocuments, useGame } from '../../../hooks/useGame'
import { useActivitySlot, useAdvanceSubtopic } from '../hooks/useSchedule'
import { readStart } from '../startSnapshot'
import styles from './ActivityResultPage.module.css'

const SPEAK_MS = 1100
const NO_BONUS_STRESS = 140

// ACT-API-011의 결과 이름을 화면에서 쓰는 이름으로 바꾼다. 0이나 null은 변화가 없다는 뜻이다.
const deltasOf = (result) =>
  Object.fromEntries(
    ['affection', 'knowledge', 'logic', 'agility', 'sensitivity', 'stress'].map((key) => [
      key,
      result?.[`${key}Delta`] ?? 0,
    ]),
  )

function lineOf({ activityType, marks, keptCount }) {
  if (activityType === 'REST') return '아빠랑 쉬니까 머리가 맑아졌어!'
  if (activityType === 'FLASHCARD') {
    if (keptCount === undefined) return ''
    return keptCount > 0 ? '모르는 건 노트에 끼워 뒀어.' : '다 아는 거였어!'
  }
  if (!marks?.length) return ''
  const correct = marks.filter(Boolean).length
  if (correct === marks.length) return '다 맞았어! 아빠, 나 잘했지?'
  return correct >= 2
    ? '거의 다 맞았다! 다음엔 다 맞힐 거야.'
    : '으… 어려웠어. 정리 노트 다시 볼래.'
}

export default function ActivityResultPage() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [params] = useSearchParams()
  const slotId = params.get('slot')
  const { gameId, game, noGame, isLoading, error, refetch } = useGame()
  const slot = useActivitySlot(gameId, slotId)

  if (noGame) return <Navigate to="/title" replace />
  if (!slotId) return <Navigate to="/main" replace />
  if ((error && !game) || (slot.error && !state)) {
    const retry = () => {
      if (error) refetch()
      if (slot.error) slot.refetch()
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
  if (isLoading || !game || (!state && !slot.data)) return <Loading />

  const start = readStart(slotId)
  const planned = game.schedule?.slots.find((item) => item.slotId === slotId)
  const activityType = state?.activityType ?? planned?.activityType ?? start?.activityType
  if (!activityType) return <Navigate to="/main" replace />
  const result = state ?? {
    deltas: deltasOf(slot.data.result),
    perfectBonus: slot.data.result?.perfectBonusAwarded ?? false,
  }
  return (
    <Result
      result={{ ...result, activityType }}
      initialStress={slot.data?.initialStress}
      start={start}
      slotId={slotId}
      documentId={planned?.documentId ?? start?.documentId ?? null}
      gameId={gameId}
      game={game}
      refetch={refetch}
    />
  )
}

function Result({ result, initialStress, start, slotId, documentId, gameId, game, refetch }) {
  const navigate = useNavigate()
  const daughterRef = useRef(null)
  const documents = useDocuments()
  const advance = useAdvanceSubtopic()
  const [speaking, setSpeaking] = useState(false)
  const [checking, setChecking] = useState(false)
  const [failed, setFailed] = useState(false)
  const [offering, setOffering] = useState(false) // 다 배운 과목의 '새 자료' 창

  useEffect(() => {
    const timer = setTimeout(() => setSpeaking(true), SPEAK_MS)
    return () => clearTimeout(timer)
  }, [])

  const { activityType, marks = [], keptCount, deltas = {}, perfectBonus, ungradable } = result
  const { name, icon } = ACTIVITIES[activityType]
  const progress = game.subjects.find((subject) => subject.documentId === documentId)?.progress
  const before = start?.subjects[documentId]
  const subjectName = documents.data?.documents.find((item) => item.documentId === documentId)?.title
  const changed = Object.values(deltas).some(Boolean)
  const scored = marks.length > 0 && !ungradable
  const allCorrect = scored && marks.every(Boolean)
  const lostBonus =
    allCorrect &&
    !perfectBonus &&
    ['TRUE_FALSE', 'MULTIPLE_CHOICE'].includes(activityType) &&
    initialStress >= NO_BONUS_STRESS
  const finished = Boolean(before && progress && progress.completed >= progress.total && before.completed < progress.total)
  const movedOn = Boolean(before && progress && !finished && progress.currentSubtopicId !== before.subtopicId)
  const canAdvance =
    game.subtopicAdvanceMode === 'SELF' &&
    !movedOn &&
    Boolean(progress?.advanceEligible && progress.nextSubtopicAvailable)

  const goNext = (variables) =>
    advance.mutate(variables, {
      onSuccess: () => navigate(`/note/arrival?document=${documentId}`, { replace: true }),
    })

  // 최신 상태를 새로 불러온 뒤 다음 화면을 정한다.
  const proceed = async (offered) => {
    if (checking) return
    setChecking(true)
    setFailed(false)
    const { data: latest, error } = await refetch()
    setChecking(false)
    if (error || !latest) {
      setFailed(true)
      return
    }
    const go = (path) => navigate(path, { replace: true })
    if (latest.ending) return navigate('/ending', { replace: true, state: { gameId } })
    if (latest.runaway) return go('/runaway')
    if (finished && !offered) return setOffering(true)

    const slots = latest.schedule?.slots ?? []
    const sameMonth = slots.some((slot) => slot.slotId === slotId)
    if (sameMonth && slots.some(({ status }) => status !== 'COMPLETED')) {
      return go('/schedule?continue=1')
    }
    if (latest.month === 10) return go('/festival')
    const turnedBad = ['DEPRESSED', 'ANGRY'].includes(latest.emotion) && latest.emotion !== start?.emotion
    if (start && turnedBad) return go('/status-event')
    const fresh = latest.subjects.find((subject) => {
      const old = start?.subjects[subject.documentId]
      const current = subject.progress?.currentSubtopicId
      return old && current && current !== old.subtopicId
    })
    return go(fresh ? `/note/arrival?document=${fresh.documentId}` : '/main')
  }

  return (
    <section className={styles.screen} aria-label="행동 결과">
      <div className={styles.scroll} data-bubble-avoid="">
        <div className={`${styles.rod} ${styles.topRod}`} />
        <div className={styles.paper}>
          <h2 className={styles.title}>
            <Icon id={icon} size="lg" />
            {name}
          </h2>
          <div className={styles.ornament} aria-hidden="true">
            ❦ ❦ ❦
          </div>
          {scored && (
            <>
              <div className={styles.marks}>
                {marks.map((correct, index) => (
                  <i key={index} className={correct ? styles.correct : styles.wrong}>
                    {correct ? 'O' : 'X'}
                  </i>
                ))}
              </div>
              <div className={styles.score}>
                {marks.filter(Boolean).length} / {marks.length}
              </div>
            </>
          )}
          {activityType === 'FLASHCARD' && keptCount > 0 && (
            <div className={styles.extra}>
              <Icon id="IC-110" size="sm" />
              보관 {keptCount}
            </div>
          )}
          {(perfectBonus || lostBonus) && (
            <div className={styles.extra}>
              <Icon id="IC-32" size="sm" />
              {perfectBonus ? '만점 보너스' : '스트레스 140 이상 · 만점 보너스 없음'}
            </div>
          )}
          {movedOn && subjectName && (
            <div className={styles.extra}>
              다음 소주제 · {subjectName} {progress.completed + 1}
            </div>
          )}
          {canAdvance && (
            <div className={styles.extra}>
              <Button
                disabled={advance.isPending}
                onClick={() =>
                  goNext({
                    gameId,
                    documentId,
                    expectedCurrentSubtopicId: progress.currentSubtopicId,
                    requestKey: crypto.randomUUID(),
                  })
                }
              >
                다음 소주제
              </Button>
              {advance.isError && <RetryNotice onRetry={() => goNext(advance.variables)} />}
            </div>
          )}
          <div className={styles.deltas}>
            {changed && !ungradable ? (
              <DeltaRows deltas={deltas} />
            ) : (
              <div className={styles.unchanged}>변화 없음</div>
            )}
          </div>
          {failed && (
            <div className={styles.failed}>
              <RetryNotice onRetry={() => proceed(offering)} />
            </div>
          )}
          <button
            type="button"
            className={`tip ${styles.seal}`}
            data-tip="확인"
            aria-label="확인"
            disabled={checking}
            onClick={() => proceed(false)}
          />
        </div>
        <div className={`${styles.rod} ${styles.bottomRod}`} />
      </div>
      <Daughter
        ref={daughterRef}
        x={1590}
        age={game.daughter.age}
        face={EMOTIONS[game.emotion].face}
      />
      {speaking && !ungradable && <SpeechBubble text={lineOf(result)} figureRef={daughterRef} />}
      {offering && (
        <Dialog
          title="새 자료"
          actions={[
            {
              label: '자료 올리기',
              primary: true,
              onClick: () => navigate('/documents?from=schedule'),
            },
            {
              label: '나중에',
              onClick: () => {
                setOffering(false)
                proceed(true)
              },
            },
          ]}
        />
      )}
    </section>
  )
}
