import { Navigate, useNavigate } from 'react-router'
import Dialog from '../../../components/Dialog'
import Loading from '../../../components/Loading'

// 오류 코드에 따라 옮겨 갈 화면. 지금 볼 수 없는 화면을 주소로 열었을 때 쓴다.
const REDIRECTS = {
  FESTIVAL_NOT_OPEN: '/main',
  FESTIVAL_ALREADY_FINISHED: '/main',
  FESTIVAL_BRACKET_NOT_READY: '/festival',
  FESTIVAL_EVENT_NOT_SELECTED: '/festival/bracket',
  FESTIVAL_CONTENT_NOT_READY: '/festival/bracket',
  AI_SERVICE_UNAVAILABLE: '/festival/bracket',
  MATCH_NOT_FOUND: '/festival/bracket',
  MATCH_NOT_PLAYABLE: '/festival/bracket',
  MATCH_ALREADY_FINISHED: '/festival/bracket',
}

// 화면 내용을 아직 보여 줄 수 없을 때: 불러오는 중, 연결 문제, 다른 화면으로 옮기기
export default function FestivalStatus({ noGame, error, onRetry }) {
  const navigate = useNavigate()

  if (noGame) return <Navigate to="/title" replace />
  if (!error) return <Loading />

  const redirect = REDIRECTS[error.businessCode]
  if (redirect) return <Navigate to={redirect} replace />
  return (
    <Dialog
      title="연결 문제"
      actions={[
        { label: '다시 시도', primary: true, onClick: onRetry },
        { label: '타이틀로', onClick: () => navigate('/title') },
      ]}
    />
  )
}
