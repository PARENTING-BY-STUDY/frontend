import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import Button from '../../../components/Button'
import Daughter from '../../../components/Daughter'
import Dialog from '../../../components/Dialog'
import Icon from '../../../components/Icon'
import Loading from '../../../components/Loading'
import RetryNotice from '../../../components/RetryNotice'
import SpeechBubble from '../../../components/SpeechBubble'
import { EMOTIONS } from '../../../constants/game'
import { useGame } from '../../../hooks/useGame'
import { useNoteStore } from '../../../store/noteStore'
import { FESTIVAL_RECORDS, RECENT_STORIES } from '../api/mainMock'
import RecordBook from '../components/RecordBook'
import { useResumeSubtopic } from '../hooks/useResumeSubtopic'
import styles from './MainPage.module.css'

// path가 없는 항목은 고도화 기능이라 보이기만 한다.
const MENU = [
  { icon: 'IC-04', name: '대화', path: '/chat' },
  { icon: 'IC-86', name: '인벤토리 · 고도화' },
  { icon: 'IC-05', name: '상점 · 고도화' },
  { icon: 'IC-87', name: '옷장·방 · 고도화' },
  { icon: 'IC-57', name: '설정', path: '/settings' },
]

const MOOD_LINES = {
  DEPRESSED: '아빠… 나 좀 지쳤어.',
  ANGRY: '…아빠는 나한테 관심 없지?',
  HAPPY: '오늘 기분 최고야!',
}

const DAUGHTER_X = 960
const DAUGHTER_X_BESIDE_BOOK = 1620
const BOOK_CLOSE_MS = 1050
const LATER_KEY = 'pbs-start-later' // '나중에 할게'를 고른 소주제

function lineOf({ candidate, postponed, unread, emotion }) {
  if (candidate && !postponed) {
    return `아빠, ${candidate.documentName} 준비됐어! 첫 장은 ‘${candidate.subtopicTitle}’이야.`
  }
  if (unread) return '아빠! 새 정리 노트 썼어. 펼쳐 봐!'
  return MOOD_LINES[emotion] ?? ''
}

export default function MainPage() {
  const { gameId, game, noGame, isLoading, error, refetch } = useGame()
  const navigate = useNavigate()

  if (isLoading) return <Loading />
  if (noGame) return <Navigate to="/title" replace />
  if (error && !game) {
    return (
      <Dialog
        title="연결 문제"
        actions={[
          { label: '다시 시도', primary: true, onClick: refetch },
          { label: '타이틀로', onClick: () => navigate('/title') },
        ]}
      />
    )
  }
  if (game.ending) return <Navigate to="/ending" replace state={{ gameId }} />
  if (game.runaway) return <Navigate to="/runaway" replace />
  if (game.month === 10) return <Navigate to="/festival" replace />
  return <Room gameId={gameId} game={game} />
}

function Room({ gameId, game }) {
  const navigate = useNavigate()
  const daughterRef = useRef(null)
  const bookRef = useRef(null)
  const tagRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [bookOut, setBookOut] = useState(false) // 덮은 책이 이름표로 돌아갈 때까지 true
  const [silent, setSilent] = useState(false)
  const [postponedId, setPostponedId] = useState(() => sessionStorage.getItem(LATER_KEY))
  const readSubtopics = useNoteStore((state) => state.readSubtopics)
  const resume = useResumeSubtopic()

  useEffect(() => {
    if (open || !bookOut) return undefined
    tagRef.current.focus({ preventScroll: true })
    const timer = setTimeout(() => setBookOut(false), BOOK_CLOSE_MS)
    return () => clearTimeout(timer)
  }, [open, bookOut])

  const { daughter, year, month, gold, stats, runaway } = game
  const emotion = EMOTIONS[game.emotion]
  const candidate = game.waitingForSubtopic
    ? game.resumeCandidates.find(({ status, subtopicId }) => status === 'READY' && subtopicId)
    : undefined
  const postponed = candidate?.subtopicId === postponedId
  const unread = game.subjects.find(
    ({ documentId, progress }) =>
      progress?.currentSubtopicId && readSubtopics[documentId] !== progress.currentSubtopicId,
  )
  const slotsLeft =
    game.schedule?.slots.filter(({ status }) => status !== 'COMPLETED').length ?? 3
  const nameLength = [...daughter.name].length
  const longName = nameLength > 5

  const openBook = () => {
    setOpen(true)
    setBookOut(true)
    setSilent(true)
  }
  // 책 바깥을 누르면 덮기만 하고 다른 소품은 눌리지 않는다.
  const closeOutside = (event) => {
    if (!open || bookRef.current.contains(event.target)) return
    event.stopPropagation()
    event.preventDefault()
    setOpen(false)
  }
  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => event.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  const startSubtopic = (variables) =>
    resume.mutate(variables, {
      onSuccess: ({ resumed }) => {
        if (resumed) navigate(`/note/arrival?document=${variables.documentId}`)
      },
    })
  const postpone = () => {
    sessionStorage.setItem(LATER_KEY, candidate.subtopicId)
    setPostponedId(candidate.subtopicId)
  }

  return (
    <section
      className={`${styles.screen} ${open ? styles.open : ''}`}
      aria-label="육성 메인"
      onClickCapture={closeOutside}
    >
      <div inert={open}>
        <button
          type="button"
          className={`tip ${styles.hud} ${styles.calendar}`}
          data-tip="이번 달 편성"
          data-bubble-avoid=""
          disabled={runaway}
          onClick={() => navigate('/schedule')}
        >
          <span className={styles.year}>{year}년차</span>
          <span className={styles.month}>
            {month}
            <small>월</small>
          </span>
        </button>
        <button
          ref={tagRef}
          type="button"
          className={`tip ${styles.hud} ${styles.nameTag}`}
          data-tip="기록장"
          data-bubble-avoid=""
          aria-label="기록장"
          aria-expanded={open}
          onClick={openBook}
        >
          <b style={longName ? { fontSize: (19 - (nameLength - 5) * 1.3) * 1.5 } : undefined}>
            {daughter.name}
            {!longName && <Icon id={emotion.icon} size="sm" />}
          </b>
          <span className={styles.age}>
            {longName && <Icon id={emotion.icon} size="sm" />}
            {daughter.age}세 · {emotion.name}
          </span>
        </button>
        <nav className={`${styles.hud} ${styles.menu}`} aria-label="메뉴" data-bubble-avoid="">
          {MENU.map(({ icon, name, path }) => (
            <button
              key={name}
              type="button"
              className={`tip ${styles.peg}`}
              data-tip={name}
              aria-label={name}
              aria-disabled={path ? undefined : true}
              onClick={path && (() => navigate(path))}
            >
              <Icon id={icon} className={styles.pegIcon} />
            </button>
          ))}
        </nav>
        <button
          type="button"
          className={`tip ${styles.hud} ${styles.notebook} ${unread ? styles.fresh : ''}`}
          data-tip="딸의 정리 노트"
          data-bubble-avoid=""
          aria-label="딸의 정리 노트"
          onClick={() =>
            navigate(unread ? `/note/arrival?document=${unread.documentId}` : '/note')
          }
        >
          {unread && <span className={styles.dot} />}
        </button>
        <button
          type="button"
          className={`tip ${styles.hud} ${styles.scroll}`}
          data-tip="이번 달 편성"
          data-bubble-avoid=""
          disabled={runaway}
          onClick={() => navigate('/schedule')}
        >
          <span className={styles.scrollText}>
            이번 달 편성
            <small>{slotsLeft > 0 ? `${slotsLeft}칸 남음` : '완료'}</small>
          </span>
        </button>
      </div>
      <div className={`tip ${styles.gold}`} data-tip="금화" data-bubble-avoid="">
        <Icon id="IC-85" className={styles.goldIcon} />
        <span>{gold.toLocaleString()}</span>
      </div>
      <RecordBook
        ref={bookRef}
        open={open}
        stats={stats}
        festivalRecords={FESTIVAL_RECORDS}
        stories={RECENT_STORIES}
      />
      <Daughter
        ref={daughterRef}
        x={open || bookOut ? DAUGHTER_X_BESIDE_BOOK : DAUGHTER_X}
        age={daughter.age}
        face={emotion.face}
      />
      {!silent && (
        <SpeechBubble
          text={lineOf({ candidate, postponed, unread, emotion: game.emotion })}
          figureRef={daughterRef}
        />
      )}
      {candidate && (
        <div className={styles.waiting} data-bubble-avoid="">
          <Button
            primary
            disabled={resume.isPending}
            onClick={() =>
              startSubtopic({
                gameId,
                documentId: candidate.documentId,
                subtopicId: candidate.subtopicId,
                requestKey: crypto.randomUUID(),
              })
            }
          >
            학습 시작
          </Button>
          {!postponed && <Button onClick={postpone}>나중에 할게</Button>}
          {resume.isError && (
            <RetryNotice
              linkClassName={styles.retry}
              onRetry={() => startSubtopic(resume.variables)}
            />
          )}
        </div>
      )}
    </section>
  )
}
