import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import Button from '../../../components/Button'
import ConnectionDialog from '../../../components/ConnectionDialog'
import Daughter from '../../../components/Daughter'
import Icon from '../../../components/Icon'
import Ledger from '../../../components/Ledger'
import Loading from '../../../components/Loading'
import SpeechBubble from '../../../components/SpeechBubble'
import { useGame } from '../../../hooks/useGame'
import { fileInfoOf, rememberSize } from '../api/documentsMock'
import DropZone from '../components/DropZone'
import FileRow, { RowButton } from '../components/FileRow'
import PresetShelf from '../components/PresetShelf'
import SubscribeBadge from '../components/SubscribeBadge'
import {
  isWorking,
  useDocumentList,
  useRecoveryActions,
  useRetryDocument,
  useUploadDocument,
} from '../hooks/useDocumentFiles'
import { fileLimitOf, isPdf, retrySay, uploadProblem } from '../uploadProblem'
import styles from './DocumentsPage.module.css'

const toMegabytes = (bytes) => Math.round((bytes / 1048576) * 10) / 10
const sizeText = ({ pages, megabytes }) => `${pages ? `${pages}쪽 · ` : ''}${megabytes}MB`

export default function DocumentsPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const fromSchedule = params.get('from') === 'schedule'
  const { game } = useGame()
  const list = useDocumentList()
  const { mutateAsync: upload } = useUploadDocument()
  const retry = useRetryDocument()
  // 아직 서버 목록에 없는 파일: { id, file, megabytes, state: 'sending' | 'failed' | 'rejected', problem }
  const [drafts, setDrafts] = useState([])
  // 이번에 올린 자료는 처리 중이어도 골라서 시작할 수 있다.
  const [freshIds, setFreshIds] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [say, setSay] = useState({ id: 0, text: '' })
  const figureRef = useRef(null)
  const retryKeys = useRef(new Map())

  const documents = list.data?.documents
  // 실패한 자료마다 다시 시도할지, 파일을 바꿔야 하는지
  const recoveryActions = useRecoveryActions(documents)
  const isEmpty = documents?.length === 0
  const greeting = isEmpty && drafts.length === 0 ? '아빠, 뭐 공부할 거야?' : ''
  const [greeted, setGreeted] = useState(false)
  if (documents && !greeted) {
    setGreeted(true)
    if (greeting) setSay({ id: 1, text: greeting })
  }

  // 편성에서 왔으면 책 바깥을 누르거나 Esc로 돌아간다.
  useEffect(() => {
    if (!fromSchedule) return undefined
    const goBack = (event) => {
      if (event.key === 'Escape') navigate('/schedule')
    }
    document.addEventListener('keydown', goBack)
    return () => document.removeEventListener('keydown', goBack)
  }, [fromSchedule, navigate])

  if (!list.data) {
    return list.isError && !list.isFetching ? (
      <ConnectionDialog onRetry={() => list.refetch()} />
    ) : (
      <Loading />
    )
  }

  const { limit } = list.data
  const subscribed = limit.max > 1
  const fileLimit = fileLimitOf(limit.max)
  const waitingCount = drafts.filter(({ state }) => state !== 'rejected').length
  const count = limit.count + waitingCount
  const selected = documents.find(({ documentId }) => documentId === selectedId)
  const isInUse = ({ progress }) => progress?.completed > 0
  const canSelect = (item) =>
    !item.locked &&
    !isInUse(item) &&
    (item.status === 'READY' || (isWorking(item.status) && freshIds.includes(item.documentId)))

  const speak = (text) => setSay(({ id }) => ({ id: id + 1, text }))
  const dropDraft = (id) => setDrafts((current) => current.filter((draft) => draft.id !== id))
  const changeDraft = (id, patch) =>
    setDrafts((current) =>
      current.map((draft) => (draft.id === id ? { ...draft, ...patch } : draft)),
    )

  // draft.id를 요청 키로 써서 다시 시도해도 같은 요청이 된다.
  const send = async (draft) => {
    changeDraft(draft.id, { state: 'sending' })
    try {
      const { documentId } = await upload({ idempotencyKey: draft.id, file: draft.file })
      rememberSize(documentId, draft.megabytes)
      setFreshIds((current) => [...current, documentId])
      await list.refetch()
      dropDraft(draft.id)
      setSelectedId(documentId)
      speak('아빠, 이거 같이 하자! 재밌겠다.')
    } catch (error) {
      if (error.retryable) {
        changeDraft(draft.id, { state: 'failed' })
        return
      }
      const problem = uploadProblem(error, draft.megabytes, fileLimit)
      changeDraft(draft.id, { state: 'rejected', problem })
      speak(problem.say ?? '')
    }
  }

  const addFile = (file) => {
    const draft = { id: crypto.randomUUID(), file, megabytes: toMegabytes(file.size) }
    // PDF가 아니면 서버도 415로 거절한다. 큰 파일을 다 보낸 뒤에 거절당하지 않도록 보내기 전에 알려 준다.
    if (!isPdf(file)) {
      const problem = uploadProblem({ businessCode: 'FILE_TYPE_UNSUPPORTED' }, draft.megabytes, fileLimit)
      setDrafts((current) => [...current, { ...draft, state: 'rejected', problem }])
      speak(problem.say)
      return
    }
    setDrafts((current) => [...current, draft])
    send(draft)
  }

  const retryProcessing = (documentId) => {
    if (retry.isPending) return
    const keys = retryKeys.current
    if (!keys.has(documentId)) keys.set(documentId, crypto.randomUUID())
    retry.mutate(
      { idempotencyKey: keys.get(documentId), documentId },
      {
        onSuccess: () => {
          keys.delete(documentId)
          // 앞에서 거절돼 나온 말풍선이 남아 있으면 지운다.
          speak('')
        },
        onError: (error) => {
          // 서버가 거절한 요청은 끝난 것이므로 다음에는 새 요청 키를 쓴다. 연결 오류면 같은 키로 다시 보낸다.
          if (!error.retryable) keys.delete(documentId)
          speak(retrySay(error))
        },
      },
    )
  }

  const start = () => {
    const next = new URLSearchParams({ document: selectedId })
    if (fromSchedule) next.set('from', 'schedule')
    navigate(`/curriculum?${next}`)
  }

  const goSubscribe = () => navigate('/settings?tab=sub')

  const renderDocument = (item, index) => {
    const size = sizeText(fileInfoOf(item.documentId, index))
    const working = isWorking(item.status)
    const selectable = canSelect(item)
    const row = { icon: 'IC-15', title: item.title, detail: size }
    const recoveryAction = recoveryActions[item.documentId]
    if (item.status === 'FAILED') {
      // 파일을 바꿔야 하는 자료는 다시 시도해도 서버가 거절하므로, 버튼 대신 이유를 보여 준다.
      const state = recoveryAction === 'REPLACE_FILE' ? '처리 실패 · 다른 파일 필요' : '처리 실패'
      Object.assign(row, { icon: 'IC-76', state, failed: true })
    } else if (working && !selectable) Object.assign(row, { icon: 'IC-113', spinning: true, state: '처리 중' })
    else if (item.locked) row.icon = 'IC-69'
    else if (isInUse(item)) {
      row.icon = 'IC-79'
      if (game) row.detail = `${size} · ${game.daughter.name} 사용 중`
    }
    return (
      <FileRow
        key={item.documentId}
        {...row}
        selected={item.documentId === selectedId}
        onSelect={selectable ? () => setSelectedId(item.documentId) : undefined}
      >
        {recoveryAction === 'RETRY' && (
          <RowButton onClick={() => retryProcessing(item.documentId)}>다시 시도</RowButton>
        )}
        {/* 자료 삭제는 고도화 기능이라 자리만 두고 동작은 넣지 않는다. */}
        <RowButton aria-disabled="true">삭제</RowButton>
      </FileRow>
    )
  }

  const renderDraft = (draft) => {
    const { id, file, megabytes, state, problem } = draft
    if (state === 'rejected') {
      return (
        <FileRow key={id} tone="bad" icon={problem.icon} title={file.name} detail={problem.reason}>
          {problem.limited && !subscribed && <SubscribeBadge>구독</SubscribeBadge>}
          <RowButton onClick={() => dropDraft(id)}>빼기</RowButton>
        </FileRow>
      )
    }
    const isFailed = state === 'failed'
    return (
      <FileRow
        key={id}
        icon={isFailed ? 'IC-76' : 'IC-113'}
        spinning={!isFailed}
        title={file.name}
        detail={`${megabytes}MB`}
        state={isFailed ? '처리 실패' : '처리 중'}
        failed={isFailed}
      >
        {isFailed && <RowButton onClick={() => send(draft)}>다시 시도</RowButton>}
        <RowButton disabled={!isFailed} onClick={() => dropDraft(id)}>
          삭제
        </RowButton>
      </FileRow>
    )
  }

  const left = (
    <>
      <h1 className={styles.title}>내 자료</h1>
      <div className={styles.meter}>
        <span className="tip" data-tip="보유 자료">
          <Icon id="IC-75" size="sm" />
        </span>
        <span className={styles.bar}>
          <i style={{ width: `${Math.min(100, (count / limit.max) * 100)}%` }} />
        </span>
        <span>
          {count} / {limit.max}
        </span>
      </div>
      <div className={styles.meter}>
        <span className="tip" data-tip="파일 한도">
          <Icon id="IC-77" size="sm" />
        </span>
        <span className={styles.limit}>
          파일당 {fileLimit.pages}쪽 · {fileLimit.megabytes}MB
        </span>
        {!subscribed && <SubscribeBadge>구독 확장</SubscribeBadge>}
      </div>
      <div className={styles.files}>
        {documents.map(renderDocument)}
        {drafts.map(renderDraft)}
        {isEmpty && drafts.length === 0 && <div className={styles.empty}>비어 있음</div>}
      </div>
    </>
  )

  const right = (
    <>
      <DropZone
        locked={count >= limit.max}
        onFile={addFile}
        onSubscribe={subscribed ? undefined : goSubscribe}
      />
      <PresetShelf />
      <div className={styles.actions}>
        <Button primary disabled={!selected || !canSelect(selected)} onClick={start}>
          이 자료로 시작
        </Button>
      </div>
    </>
  )

  return (
    <>
      {fromSchedule && <div className={styles.outside} onClick={() => navigate('/schedule')} />}
      <Ledger className={styles.ledger} left={left} right={right} />
      <Daughter ref={figureRef} x={1665} age={game?.daughter.age ?? 12} />
      {say.text && <SpeechBubble key={say.id} text={say.text} figureRef={figureRef} />}
    </>
  )
}
