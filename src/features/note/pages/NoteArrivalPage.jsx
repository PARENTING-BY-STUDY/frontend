import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import Daughter from '../../../components/Daughter'
import ConnectionDialog from '../../../components/ConnectionDialog'
import Loading from '../../../components/Loading'
import SpeechBubble from '../../../components/SpeechBubble'
import { EMOTIONS } from '../../../constants/game'
import { useDocuments, useGame } from '../../../hooks/useGame'
import { useNoteStore } from '../../../store/noteStore'
import NoteErrorDialog from '../components/NoteErrorDialog'
import ArrivalBook from '../components/ArrivalBook'
import { useArchivedNotes, useKeptCards, useNote } from '../hooks/useNote'
import { pace } from '../../../store/paceStore'
import styles from './NoteArrivalPage.module.css'

const SPEAK_MS = 1000
const FLIP_MS = 1500
const OPEN_MS = 3200

export default function NoteArrivalPage() {
  const [params] = useSearchParams()
  const readSubtopics = useNoteStore((state) => state.readSubtopics)
  const { gameId, game, noGame, isLoading, error, refetch } = useGame()

  if (isLoading) return <Loading />
  if (noGame) return <Navigate to="/title" replace />
  if (error && !game) {
    return <ConnectionDialog onRetry={refetch} />
  }

  const learning = game.subjects.filter(({ progress }) => progress?.currentSubtopicId)
  const requested = params.get('document')
  const subject = requested
    ? learning.find(({ documentId }) => documentId === requested)
    : learning.find(
        ({ documentId, progress }) => readSubtopics[documentId] !== progress.currentSubtopicId,
      ) ?? learning[0]
  if (!subject) return <Navigate to="/main" replace />
  return (
    <Arrival
      gameId={gameId}
      documentId={subject.documentId}
      key={subject.progress.currentSubtopicId}
      age={game.daughter.age}
      face={EMOTIONS[game.emotion].face}
    />
  )
}

function Arrival({ gameId, documentId, age, face }) {
  const navigate = useNavigate()
  const daughterRef = useRef(null)
  const [speaking, setSpeaking] = useState(false)
  const [flipping, setFlipping] = useState(false)
  // 진도 변경 시 공개된 장을 조회한다. 도착 연출에서 같은 장을 다시 공개하지 않는다.
  const note = useNote(gameId, documentId)
  useDocuments()
  useArchivedNotes()
  useKeptCards()

  const ready = note.isSuccess && !note.isFetching
  const openNote = () =>
    navigate(`/note?document=${documentId}`, { replace: true, state: { seamless: true } })
  const openRef = useRef(openNote)
  useEffect(() => {
    openRef.current = openNote
  })

  useEffect(() => {
    if (!ready) return
    const timers = [
      setTimeout(() => setSpeaking(true), pace(SPEAK_MS)),
      setTimeout(() => setFlipping(true), pace(FLIP_MS)),
      setTimeout(() => openRef.current(), pace(OPEN_MS)),
    ]
    return () => timers.forEach(clearTimeout)
  }, [ready])

  if (note.isError && !note.isFetching) {
    return (
      <NoteErrorDialog
        error={note.error}
        onRetry={note.refetch}
        onMain={() => navigate('/main', { replace: true })}
      />
    )
  }
  if (!ready) return <Loading />

  return (
    <section className={styles.screen} aria-label="정리 노트 도착">
      <ArrivalBook flipping={flipping} onSkip={openNote} />
      <Daughter ref={daughterRef} x={1665} age={age} face={face} />
      {speaking && (
        <SpeechBubble text="아빠, 새로 배울 거 내가 정리해 봤어!" figureRef={daughterRef} />
      )}
    </section>
  )
}
