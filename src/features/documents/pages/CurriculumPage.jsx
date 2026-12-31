import { useRef } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import ConnectionDialog from '../../../components/ConnectionDialog'
import Daughter from '../../../components/Daughter'
import Dialog from '../../../components/Dialog'
import Loading from '../../../components/Loading'
import SpeechBubble from '../../../components/SpeechBubble'
import { useGame, useStartDocument } from '../../../hooks/useGame'
import CurriculumBook from '../components/CurriculumBook'
import ProcessSteps from '../components/ProcessSteps'
import { useDocumentStatus, useRetryDocument } from '../hooks/useDocumentFiles'
import { useStepProgress } from '../hooks/useStepProgress'

const STEP_SAYS = ['아빠가 준 자료 읽는 중…', '개념끼리 실로 잇는 중!', '노트 쓰는 중이야. 조금만!']
const FAILED_SAY = '아빠… 뭔가 꼬였나 봐.'
const REPLACE_SAY = '아빠, 이 파일은 못 읽겠어… 다른 걸로 줄래?'
const DONE_SAY = '아빠, 이거 다 배우는 거야? 기대돼!'

export default function CurriculumPage() {
  const navigate = useNavigate()
  const entry = useStartDocument()
  const entryKey = useRef(null)
  const [params] = useSearchParams()
  const documentId = params.get('document')
  const fromSchedule = params.get('from') === 'schedule'
  const { gameId, game, isLoading, error, refetch } = useGame()
  const document = useDocumentStatus(documentId)
  const retry = useRetryDocument()
  const retryKey = useRef(null)
  const figureRef = useRef(null)
  const { status, curriculum, failedStep, recoveryAction } = document.data ?? {}
  const { step, percent, done, restart } = useStepProgress(status, failedStep)

  if (!documentId) return <Navigate to="/documents" replace />
  if (!document.data) {
    return document.isError && !document.isFetching ? (
      <ConnectionDialog onRetry={() => document.refetch()} />
    ) : (
      <Loading />
    )
  }

  if (done && isLoading) return <Loading />
  if (done && error && !game) return <ConnectionDialog onRetry={refetch} />
  if (done && !gameId) return <Navigate to="/title" replace />
  const chooseOther = () => navigate(fromSchedule ? '/documents?from=schedule' : '/documents')
  if (done && document.isFetching && !curriculum?.subtopics?.length) return <Loading />
  if (done && !curriculum?.subtopics?.length) {
    return (
      <Dialog
        title="자료에서 소주제를 찾지 못했어요"
        actions={[
          { label: '다시 확인', primary: true, onClick: () => document.refetch() },
          { label: '다른 자료', onClick: chooseOther },
        ]}
      />
    )
  }

  const failed = status === 'FAILED'
  // 실패했을 때 할 일은 서버가 정해 준다. (DOC-API-017)
  // RETRY: 같은 파일로 다시 시도한다. REPLACE_FILE: 파일을 읽을 수 없어 다른 파일을 올려야 한다.
  // REPLACE_FILE인데 다시 시도하면 서버가 409로 거절하므로 그 버튼을 보여 주지 않는다.
  const needsNewFile = failed && recoveryAction === 'REPLACE_FILE'
  const say = needsNewFile ? REPLACE_SAY : failed ? FAILED_SAY : done ? DONE_SAY : STEP_SAYS[Math.min(step, 2)]

  const retryProcessing = () => {
    if (retry.isPending) return
    retryKey.current ??= crypto.randomUUID()
    retry.mutate(
      { idempotencyKey: retryKey.current, documentId },
      {
        onSuccess: ({ retryFromStep }) => {
          retryKey.current = null
          restart(retryFromStep)
        },
        onError: (error) => {
          if (!error.retryable) retryKey.current = null
        },
      },
    )
  }

  // 다시 시도가 거절되거나 연결이 끊기면 서버가 준 이유를 창에 보여 준다. (DOC-API-003, 예: 보관 한도 초과)
  const failedWarning = retry.error?.message ?? '자료를 처리하는 중 문제가 생겼습니다.'

  // 편성에서 새 과목을 더했을 때 자동 넘김이면 바로 첫 장, 아니면 메인에서 딸이 안내한다.
  const start = () => {
    if (entry.isPending) return
    entryKey.current ??= crypto.randomUUID()
    entry.mutate(
      { gameId, documentId, subtopics: curriculum.subtopics, requestKey: entryKey.current },
      {
        onSuccess: (latest) => {
          if (!latest.waitingForSubtopic && fromSchedule && latest.subtopicAdvanceMode === 'AUTO') {
            navigate(`/note/arrival?document=${documentId}`)
          } else {
            navigate('/main')
          }
        },
        onError: (cause) => {
          if (!cause.retryable) entryKey.current = null
        },
      },
    )
  }

  return (
    <>
      {done ? (
        <CurriculumBook
          key={documentId}
          year={game.year}
          month={game.month}
          subtopics={curriculum.subtopics}
          onStart={start}
        />
      ) : (
        <ProcessSteps
          title={game ? `${game.daughter.name}의 커리큘럼` : '커리큘럼'}
          step={step}
          percent={percent}
        />
      )}
      <Daughter ref={figureRef} x={1590} age={game?.daughter.age ?? 12} />
      <SpeechBubble key={say} text={say} figureRef={figureRef} />
      {entry.isPending && <Loading />}
      {entry.isError && (
        <Dialog
          title="정리 노트를 열지 못했어요"
          actions={[
            { label: '다시 시도', primary: true, onClick: start },
            { label: '다른 자료', onClick: chooseOther },
          ]}
        >
          {entry.error.message}
        </Dialog>
      )}
      {failed && (
        <Dialog
          title="자료 처리 실패"
          warning={
            needsNewFile
              ? '이 파일에서는 배울 내용을 읽을 수 없습니다. 다른 PDF를 올려 주세요.'
              : failedWarning
          }
          actions={
            needsNewFile
              ? [{ label: '다른 파일 올리기', primary: true, onClick: chooseOther }]
              : [
                  { label: '다시 시도', primary: true, onClick: retryProcessing },
                  { label: '다른 자료', onClick: chooseOther },
                ]
          }
        />
      )}
    </>
  )
}
