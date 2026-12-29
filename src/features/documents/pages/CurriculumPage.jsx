import { useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import ConnectionDialog from '../../../components/ConnectionDialog'
import Daughter from '../../../components/Daughter'
import Dialog from '../../../components/Dialog'
import Loading from '../../../components/Loading'
import SpeechBubble from '../../../components/SpeechBubble'
import { gameKeys, useGame } from '../../../hooks/useGame'
import CurriculumBook from '../components/CurriculumBook'
import ProcessSteps from '../components/ProcessSteps'
import { useDocumentStatus, useRetryDocument } from '../hooks/useDocumentFiles'
import { useStepProgress } from '../hooks/useStepProgress'

const STEP_SAYS = ['아빠가 준 자료 읽는 중…', '개념끼리 실로 잇는 중!', '노트 쓰는 중이야. 조금만!']
const FAILED_SAY = '아빠… 뭔가 꼬였나 봐.'
const DONE_SAY = '아빠, 이거 다 배우는 거야? 기대돼!'

export default function CurriculumPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [params] = useSearchParams()
  const documentId = params.get('document')
  const fromSchedule = params.get('from') === 'schedule'
  const { game } = useGame()
  const document = useDocumentStatus(documentId)
  const retry = useRetryDocument()
  const retryKey = useRef(null)
  const figureRef = useRef(null)
  const { status, curriculum, failedStep } = document.data ?? {}
  const { step, percent, done, restart } = useStepProgress(status, failedStep)

  if (!documentId) return <Navigate to="/documents" replace />
  if (!document.data) {
    return document.isError && !document.isFetching ? (
      <ConnectionDialog onRetry={() => document.refetch()} />
    ) : (
      <Loading />
    )
  }

  const failed = status === 'FAILED'
  const say = failed ? FAILED_SAY : done ? DONE_SAY : STEP_SAYS[Math.min(step, 2)]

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

  // 편성에서 새 과목을 더했을 때 자동 넘김이면 바로 첫 장, 아니면 메인에서 딸이 안내한다.
  const start = () => {
    queryClient.invalidateQueries({ queryKey: gameKeys.game })
    queryClient.invalidateQueries({ queryKey: gameKeys.documents })
    if (fromSchedule && game?.subtopicAdvanceMode === 'AUTO') {
      navigate(`/note/arrival?document=${documentId}`)
    } else {
      navigate('/main')
    }
  }

  return (
    <>
      {done ? (
        <CurriculumBook subtopics={curriculum.subtopics} onStart={start} />
      ) : (
        <ProcessSteps
          title={game ? `${game.daughter.name}의 커리큘럼` : '커리큘럼'}
          step={step}
          percent={percent}
        />
      )}
      <Daughter ref={figureRef} x={1590} age={game?.daughter.age ?? 12} />
      <SpeechBubble key={say} text={say} figureRef={figureRef} />
      {failed && (
        <Dialog
          title="자료 처리 실패"
          warning="자료를 처리하는 중 문제가 생겼습니다."
          actions={[
            { label: '다시 시도', primary: true, onClick: retryProcessing },
            {
              label: '다른 자료',
              onClick: () => navigate(fromSchedule ? '/documents?from=schedule' : '/documents'),
            },
          ]}
        />
      )}
    </>
  )
}
