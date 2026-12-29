import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import Daughter from '../../../components/Daughter'
import Dialog from '../../../components/Dialog'
import Loading from '../../../components/Loading'
import SpeechBubble from '../../../components/SpeechBubble'
import { EMOTIONS } from '../../../constants/game'
import { useDocuments, useGame } from '../../../hooks/useGame'
import { useNoteStore } from '../../../store/noteStore'
import ArrivalBook from '../components/ArrivalBook'
import { useArchivedNotes, useEnterSubtopic, useKeptCards, useNote } from '../hooks/useNote'
import styles from './NoteArrivalPage.module.css'

const SPEAK_MS = 1000
const FLIP_MS = 1500
const OPEN_MS = 3200

export default function NoteArrivalPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const readSubtopics = useNoteStore((state) => state.readSubtopics)
  const { gameId, game, noGame, isLoading, error, refetch } = useGame()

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

  const learning = game.subjects.filter(({ progress }) => progress?.currentSubtopicId)
  const subject =
    learning.find(({ documentId }) => documentId === params.get('document')) ??
    learning.find(
      ({ documentId, progress }) => readSubtopics[documentId] !== progress.currentSubtopicId,
    ) ??
    learning[0]
  if (!subject) return <Navigate to="/main" replace />
  return (
    <Arrival
      gameId={gameId}
      documentId={subject.documentId}
      subtopicId={subject.progress.currentSubtopicId}
      age={game.daughter.age}
      face={EMOTIONS[game.emotion].face}
    />
  )
}

function Arrival({ gameId, documentId, subtopicId, age, face }) {
  const navigate = useNavigate()
  const daughterRef = useRef(null)
  const [requestKey] = useState(() => crypto.randomUUID())
  const [speaking, setSpeaking] = useState(false)
  const [flipping, setFlipping] = useState(false)
  const { mutate: enterSubtopic } = useEnterSubtopic()
  // 노트 화면으로 넘어갈 때 책이 끊기지 않게 미리 불러온다.
  useDocuments()
  useNote(gameId, documentId)
  useArchivedNotes()
  useKeptCards()

  // 장은 소주제가 바뀔 때 서버가 이미 더했다. 여기서는 있는지 확인만 하므로 실패해도 노트는 연다.
  useEffect(() => {
    enterSubtopic({ gameId, subtopicId, requestKey })
  }, [enterSubtopic, gameId, subtopicId, requestKey])

  const openNote = () =>
    navigate(`/note?document=${documentId}`, { replace: true, state: { seamless: true } })
  const openRef = useRef(openNote)
  useEffect(() => {
    openRef.current = openNote
  })

  useEffect(() => {
    const timers = [
      setTimeout(() => setSpeaking(true), SPEAK_MS),
      setTimeout(() => setFlipping(true), FLIP_MS),
      setTimeout(() => openRef.current(), OPEN_MS),
    ]
    return () => timers.forEach(clearTimeout)
  }, [])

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
