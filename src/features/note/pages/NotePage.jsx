import { useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router'
import Daughter from '../../../components/Daughter'
import { locatorText } from '../../../utils/locator'
import ConnectionDialog from '../../../components/ConnectionDialog'
import Dialog from '../../../components/Dialog'
import Icon from '../../../components/Icon'
import Loading from '../../../components/Loading'
import RetryNotice from '../../../components/RetryNotice'
import { EMOTIONS } from '../../../constants/game'
import { useDocuments, useGame } from '../../../hooks/useGame'
import { useNoteStore } from '../../../store/noteStore'
import { ChapterTabs, SubjectTabs } from '../components/BookTabs'
import NoteBlock, { QuestionRow } from '../components/NoteBlock'
import blockStyles from '../components/NoteBlock.module.css'
import NoteBook from '../components/NoteBook'
import NoteErrorDialog from '../components/NoteErrorDialog'
import OpeningBook, { OPENING_MS } from '../components/OpeningBook'
import {
  useArchivedNote,
  useArchivedNotes,
  useDeleteArchivedNote,
  useDeleteKeptCard,
  useKeptCards,
  useNote,
} from '../hooks/useNote'
import { toNoteBlock, toUnits } from '../noteContent'
import { pace } from '../../../store/paceStore'
import styles from './NotePage.module.css'

const FADE_MS = 300
const APPEAR_MS = 450 // 펼친 뒤 글이 나타나는 시간. NoteBook.module.css의 appear와 같다
const INDEX_FROM = 6 // 장이 이만큼 많아지면 목차가 생긴다

export default function NotePage() {
  const [params] = useSearchParams()
  const { gameId, game, noGame, isLoading, error, refetch } = useGame()
  const documents = useDocuments()

  if (noGame) return <Navigate to="/title" replace />
  const failed = (error && !game) || (documents.error && !documents.data)
  if (failed) {
    const retry = () => {
      if (error) refetch()
      if (documents.error) documents.refetch()
    }
    return <ConnectionDialog onRetry={retry} />
  }
  if (isLoading || !game || !documents.data) return <Loading />

  // 처리 중이거나 잠긴 과목은 노트를 열 수 없다.
  const started = new Map(game.subjects.map((subject) => [subject.documentId, subject.progress]))
  const subjects = documents.data.documents
    .filter(({ documentId, status, locked }) => {
      return status === 'READY' && !locked && started.get(documentId)?.currentSubtopicId
    })
    .map(({ documentId, title }) => ({
      id: documentId,
      name: title,
      subtopicId: started.get(documentId).currentSubtopicId,
    }))
  const asked = subjects.find(({ id }) => id === params.get('document'))
  return (
    <Notebook
      gameId={gameId}
      daughter={game.daughter}
      face={EMOTIONS[game.emotion].face}
      subjects={subjects}
      // 구독이 끝나 잠긴 과목이 있는지. 열 수 있는 노트가 없을 때 그 까닭을 바르게 알려 주려고 넘긴다.
      hasLocked={documents.data.documents.some(({ locked }) => locked)}
      firstId={(asked ?? subjects[0])?.id ?? null}
    />
  )
}

function Notebook({ gameId, daughter, face, subjects, hasLocked, firstId }) {
  const navigate = useNavigate()
  const entering = useLocation().state?.seamless === true
  // 노트를 여는 연출의 단계: 'opening'(책이 펼쳐짐) → 'appearing'(글이 나타남) → null(끝)
  // 새 내용이 도착한 화면에서 넘어왔으면(entering) 책이 이미 펼쳐졌으므로 다시 펼치지 않는다.
  // 움직임을 줄이도록 설정한 사용자에게도 펼치는 모습 없이 바로 보여 준다.
  const [phase, setPhase] = useState(() =>
    entering || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? null : 'opening',
  )
  const opening = phase === 'opening'
  const markRead = useNoteStore((state) => state.markRead)
  const bookRef = useRef(null)
  const [selection, setSelected] = useState({ archived: false, id: firstId })
  const [opened, setOpened] = useState(firstId ? [firstId] : [])

  const selected =
    selection.archived || subjects.some(({ id }) => id === selection.id)
      ? selection
      : { archived: false, id: firstId }
  const [tab, setTab] = useState(null) // 장 번호 | 'index' | 'keep' | null(지금 배우는 장)
  const [startAtEnd, setStartAtEnd] = useState(false)
  const [fading, setFading] = useState(false)
  const [evidence, setEvidence] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const archivedNotes = useArchivedNotes()
  const cards = useKeptCards()
  const note = useNote(gameId, selected.archived ? null : selected.id)
  const archivedNote = useArchivedNote(selected.archived ? selected.id : null)
  const removeNote = useDeleteArchivedNote()
  const removeCard = useDeleteKeptCard()

  const archived = (archivedNotes.data ?? []).map(({ archivedNoteId, subject }) => ({
    id: archivedNoteId,
    name: subject,
  }))
  const source = selected.archived ? archivedNote : note
  const failed = source.isError && !source.data // 보여 줄 노트가 하나도 없는 실패
  const subject = (selected.archived ? archived : subjects).find(({ id }) => id === selected.id)?.name ?? ''
  const chapters = useMemo(
    () => [...(source.data?.chapters ?? [])].sort((a, b) => a.no - b.no),
    [source.data],
  )
  const current = chapters.find(({ chapterId }) => chapterId === source.data?.currentChapterId) ?? chapters.at(-1)
  const keptCards = cards.data?.cards
  const keptCount = cards.data?.count ?? 0
  const showing = tab === 'keep' && keptCount === 0 ? null : tab
  const chapter = showing === null ? current : chapters.find(({ no }) => no === showing)
  const showIndex = chapters.length >= INDEX_FROM
  const page = showing === 'keep' || showing === 'index' ? showing : (chapter?.no ?? null)

  // 정해진 시간이 지나면 다음 단계로 넘어간다. 책을 눌러 건너뛰면 남은 시간은 취소된다.
  useEffect(() => {
    if (!phase) return undefined
    const timer = setTimeout(
      () => setPhase(opening ? 'appearing' : null),
      pace(opening ? OPENING_MS : APPEAR_MS),
    )
    return () => clearTimeout(timer)
  }, [phase, opening])

  const close = () => {
    subjects
      .filter(({ id }) => opened.includes(id) || (!selected.archived && id === selected.id))
      .forEach(({ id, subtopicId }) => markRead(id, subtopicId))
    navigate('/main')
  }

  const openTab = (next, atEnd = false) => {
    if (fading) return
    setEvidence(null)
    setFading(true)
    setTimeout(() => {
      setTab(next)
      setStartAtEnd(atEnd)
      setTimeout(() => setFading(false), 30) // 새 글이 투명하게 한 번 그려진 뒤 나타난다
    }, pace(FADE_MS))
  }

  const openSubject = (next) => {
    if (fading) return
    setSelected(next)
    setTab(null)
    setStartAtEnd(false)
    setEvidence(null)
    if (!next.archived) setOpened([...opened, next.id])
  }

  // 옆 장. 첫 장의 앞은 목차다.
  const neighbor = (direction) => {
    if (page === 'keep' || page === null) return null
    if (page === 'index') return direction > 0 ? chapters[0].no : null
    const at = chapters.indexOf(chapter) + direction
    if (at < 0) return showIndex ? 'index' : null
    return chapters[at]?.no ?? null
  }

  useEffect(() => {
    // 창이 떠 있는 동안에는 뒤의 노트가 키보드로 넘어가거나 닫히지 않게 한다.
    if (deleting || failed) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'ArrowRight') bookRef.current?.turn(1)
      if (event.key === 'ArrowLeft') bookRef.current?.turn(-1)
      if (event.key === 'Escape') {
        if (evidence) setEvidence(null)
        else close()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  })

  const buildUnits = () => {
    if (page === 'keep') {
      return (keptCards ?? []).map((card) => ({
        key: card.cardId,
        node: (
          <KeptCard
            card={card}
            failed={removeCard.isError && removeCard.variables === card.cardId}
            // 한 장을 지우는 동안에는 모든 카드의 삭제 버튼을 잠가 요청이 겹치지 않게 한다.
            deleting={removeCard.isPending}
            onDelete={() => removeCard.mutate(card.cardId)}
          />
        ),
      }))
    }
    if (page === 'index') return []
    return toUnits((chapter?.blocks ?? []).map(toNoteBlock)).map(({ block, atTop, joined }, index) => ({
      key: index,
      joined,
      node: <NoteBlock block={block} onSource={setEvidence} />,
      atTop: atTop && <NoteBlock block={atTop} onSource={setEvidence} />,
    }))
  }

  // 이전 단원 연결(DOC-011)은 지금 배우는 장에 대해서만 내려온다. 보관된 노트에는 links가 없다.
  // 한 장에 연결이 여러 개일 수 있으므로 장이 아니라 연결마다 한 줄씩 보여 준다.
  const links = (chapter && chapter === current ? (source.data?.links ?? []) : [])
    // 연결에는 장 ID만 있어, 눌렀을 때 옮겨 갈 장 번호(no)를 찾아 붙인다.
    .map((link) => ({ ...link, no: chapters.find(({ chapterId }) => chapterId === link.chapterId)?.no }))
    // 열 수 없는 장으로 가는 연결은 보여 주지 않는다.
    .filter(({ no }) => no !== undefined)

  const header = {
    keep: (
      <>
        <h2 className={styles.title}>보관 중인 플래시카드</h2>
        <div className={styles.subtitle}>
          {keptCount} / {cards.data?.max}
        </div>
      </>
    ),
    index: (
      <>
        <h2 className={styles.title}>목차</h2>
        <div className={styles.index}>
          {/* title은 서버가 보내 주는 장(소주제) 제목이다. (DOC-API-015, 보관된 노트는 DOC-API-008) */}
          {chapters.map(({ no, title }) => (
            <button key={no} type="button" onClick={() => openTab(no)}>
              {no}. {title}
            </button>
          ))}
        </div>
      </>
    ),
  }[page] ?? (
      // 열 수 있는 과목이 없으면 빈 책 대신 안내를 보여 준다. 잠긴 과목 때문이면 구독 안내를 보여 준다.
      selected.id === null ? (
        <p className={styles.empty}>
          {hasLocked ? '지금 볼 수 있는 정리 노트가 없어요.' : '아직 열린 정리 노트가 없어요.'}
          <br />
          {hasLocked ? '잠긴 자료는 구독하면 다시 볼 수 있어요.' : '자료를 배우기 시작하면 여기에 채워져요.'}
        </p>
      ) : chapter && (
        <>
          {/* 지금 펼친 장의 제목. 배우는 노트와 보관된 노트가 같은 자리를 함께 쓴다. */}
          <h2 className={styles.title}>{chapter.title}</h2>
          <div className={styles.subtitle}>{subject}</div>
          {links.length > 0 && (
            <div className={styles.links} role="group" aria-label="이전 단원 연결">
              {links.map(({ chapterId, relation, description, no }) => (
                // 같은 장이라도 관계 종류나 내용이 다르면 다른 연결이므로 셋을 묶어 key로 쓴다.
                <button
                  key={`${chapterId}-${relation}-${description}`}
                  type="button"
                  className={styles.link}
                  onClick={() => openTab(no)}
                >
                  <Icon id="IC-114" size="sm" className={styles.linkIcon} />
                  {/* 연결 내용은 서버가 만든 문장을 그대로 보여 준다. (DOC-API-015) */}
                  <span>
                    {description} ({no}장)
                  </span>
                </button>
              ))}
            </div>
          )}
        </>
      )
    )

  // 삭제 창을 닫는다. 지우는 중에는 결과를 보기 전에 창이 사라지지 않게 닫지 않는다.
  const closeDeleting = () => {
    if (removeNote.isPending) return
    setDeleting(false)
    removeNote.reset() // 창을 다시 열었을 때 지난 실패 표시가 남지 않게 한다.
  }

  const deleteNote = () =>
    removeNote.mutate(selected.id, {
      onSuccess: () => {
        setDeleting(false)
        openSubject({ archived: false, id: firstId })
      },
    })

  return (
    <section
      className={styles.screen}
      aria-label="딸의 정리 노트"
      onClick={(event) => {
        if (!event.target.closest('[data-note-control]')) close()
      }}
    >
      {opening ? (
        // 노트 내용은 책이 펼쳐지는 동안 미리 불러온다.
        <div data-note-control="">
          <OpeningBook onSkip={() => setPhase('appearing')} />
        </div>
      ) : (
        <>
          <div data-note-control="">
            <NoteBook
              key={`${selected.archived}-${selected.id}-${page}`}
              ref={bookRef}
              header={header}
              units={buildUnits()}
              startAtEnd={startAtEnd}
              fading={fading}
              entering={entering || phase === 'appearing'}
              hasPrevious={neighbor(-1) !== null}
              hasNext={neighbor(1) !== null}
              onEdge={(direction) => openTab(neighbor(direction), direction < 0)}
            >
              {evidence && (
                <div className={styles.evidence} data-note-control="">
                  {selected.archived && <small>삭제된 자료 · {evidence.page}</small>}
                  {evidence.excerpt}
                </div>
              )}
            </NoteBook>
          </div>
          {/* 책갈피는 책이 다 펼쳐진 뒤 글과 함께 나타난다. */}
          <div className={phase === 'appearing' ? styles.appearing : undefined}>
            <SubjectTabs
              subjects={subjects}
              archived={archived}
              selected={selected}
              onSelect={openSubject}
              onDelete={() => setDeleting(true)}
            />
            <ChapterTabs
              // 장 책갈피에 마우스를 올리면 보이는 이름: 과목 이름, 장 번호, 장 제목
              chapters={chapters.map(({ no, title }) => ({ no, name: `${subject} ${no}. ${title}` }))}
              selected={page}
              showIndex={showIndex}
              keptCount={keptCount}
              onSelect={openTab}
            />
          </div>
        </>
      )}
      <Daughter x={1665} age={daughter.age} face={face} />
      {source.isLoading && !opening && <Loading />}
      {failed && (
        <div data-note-control="">
          {/* close()는 읽음 표시까지 남기므로, 열지 못한 노트에서는 화면만 옮긴다. */}
          <NoteErrorDialog
            error={source.error}
            onRetry={source.refetch}
            onMain={() => navigate('/main')}
          />
        </div>
      )}
      {deleting && (
        <div data-note-control="">
          <Dialog
            title="정리 노트 삭제"
            warning={`${subject} · 되돌릴 수 없어요.`}
            onClose={closeDeleting}
            actions={[
              // 지우는 동안에는 두 버튼을 모두 잠가 같은 삭제 요청이 두 번 가지 않게 한다.
              { label: '삭제', primary: true, disabled: removeNote.isPending, onClick: deleteNote },
              { label: '취소', disabled: removeNote.isPending, onClick: closeDeleting },
            ]}
          >
            {removeNote.isError && <RetryNotice onRetry={deleteNote} />}
          </Dialog>
        </div>
      )}
    </section>
  )
}

// 보관함의 카드 한 장. failed면 '다시 시도'를 보여 주고, deleting이면 삭제 버튼을 누를 수 없다.
function KeptCard({ card, failed, deleting, onDelete }) {
  return (
    <div className={blockStyles.questions}>
      <QuestionRow item={{ question: card.term, core: card.meaning }}>
        {card.source?.locator && <span className={blockStyles.source}>{locatorText(card.source.locator)}</span>}
        <span className={styles.cardSubject}>{card.subject}</span>
        <button type="button" className={styles.cardDelete} disabled={deleting} onClick={onDelete}>
          삭제
        </button>
        {failed && <RetryNotice onRetry={onDelete} />}
      </QuestionRow>
    </div>
  )
}
