import ConnectionDialog from '../../../components/ConnectionDialog'
import Dialog from '../../../components/Dialog'

// 노트를 불러오지 못했을 때의 안내. 오류의 까닭에 따라 할 수 있는 일만 버튼으로 보여 준다. (DOC-API-008, DOC-API-015)
export default function NoteErrorDialog({ error, onRetry, onMain }) {
  // 연결이 끊겼거나 서버 안의 오류면 다시 시도해 볼 수 있으므로 다른 화면과 같은 '연결 문제' 창을 쓴다.
  if (error.retryable) return <ConnectionDialog onRetry={onRetry} />

  // 자료를 처리하는 중이면 잠시 뒤에 열릴 수 있어 '다시 시도'도 함께 보여 준다.
  const processing = error.businessCode === 'DOCUMENT_PROCESSING'
  // 구독이 필요하거나 이미 지워진 자료는 다시 시도해도 결과가 같으므로 메인으로 돌아가는 버튼만 둔다.
  const actions = [{ label: '메인으로', primary: !processing, onClick: onMain }]
  if (processing) actions.unshift({ label: '다시 시도', primary: true, onClick: onRetry })

  return (
    <Dialog title="노트를 열 수 없어요" actions={actions}>
      {/* 까닭은 서버가 보낸 문구를 그대로 보여 준다. 예: 구독해야 자료를 볼 수 있습니다. */}
      {error.message}
    </Dialog>
  )
}
