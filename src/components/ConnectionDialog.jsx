import { useNavigate } from 'react-router'
import Dialog from './Dialog'

// 화면 데이터를 불러오지 못했을 때
export default function ConnectionDialog({ onRetry, onTitle }) {
  const navigate = useNavigate()
  return (
    <Dialog
      title="연결 문제"
      actions={[
        { label: '다시 시도', primary: true, onClick: onRetry },
        { label: '타이틀로', onClick: onTitle ?? (() => navigate('/title')) },
      ]}
    />
  )
}
