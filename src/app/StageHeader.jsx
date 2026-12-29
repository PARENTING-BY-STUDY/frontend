import { useState } from 'react'
import { useNavigate } from 'react-router'
import Dialog from '../components/Dialog'
import Knob from '../components/Knob'
import SoundControl from '../components/SoundControl'
import { useLogout } from '../features/auth/hooks/useAuth'
import styles from './StageHeader.module.css'

// 오른쪽 위 소리·나가기 버튼
export default function StageHeader({ exit }) {
  const navigate = useNavigate()
  const [asking, setAsking] = useState(false)
  const logout = useLogout()

  const leave = () => {
    if (logout.isPending) return
    logout.mutate(undefined, {
      onSettled: () => {
        setAsking(false)
        navigate('/login', { replace: true })
      },
    })
  }

  return (
    <>
      <div className={styles.header}>
        <SoundControl />
        {exit && (
          <Knob
            icon="IC-64"
            tip="로그아웃"
            aria-label="로그아웃"
            onClick={() => setAsking(true)}
          />
        )}
      </div>
      {asking && (
        <Dialog
          title="로그아웃"
          onClose={() => setAsking(false)}
          actions={[
            { label: '로그아웃', primary: true, onClick: leave },
            { label: '취소', onClick: () => setAsking(false) },
          ]}
        />
      )}
    </>
  )
}
