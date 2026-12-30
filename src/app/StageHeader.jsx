import { useEffect, useEffectEvent, useState } from 'react'
import { useNavigate } from 'react-router'
import Dialog from '../components/Dialog'
import Knob from '../components/Knob'
import SoundControl from '../components/SoundControl'
import { useLogout } from '../features/auth/hooks/useAuth'
import { useDebugStore } from '../store/debugStore'
import { useIsDeveloper } from '../utils/developer'
import styles from './StageHeader.module.css'

// 오른쪽 위 소리·나가기 버튼
export default function StageHeader({ exit }) {
  const navigate = useNavigate()
  const [asking, setAsking] = useState(false)
  const logout = useLogout()
  const developer = useIsDeveloper()
  const debugOpen = useDebugStore((state) => state.open)
  const toggleDebug = useDebugStore((state) => state.toggleOpen)

  const handleKeyDown = useEffectEvent((event) => {
    if (!event.ctrlKey || !event.shiftKey || event.code !== 'KeyD') return
    event.preventDefault()
    if (!event.repeat) toggleDebug()
  })
  useEffect(() => {
    if (!import.meta.env.DEV || !developer) return undefined
    const listen = (event) => handleKeyDown(event)
    document.addEventListener('keydown', listen)
    return () => document.removeEventListener('keydown', listen)
  }, [developer])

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
        <div className={styles.sound}>
          {import.meta.env.DEV && developer && (
            <button
              type="button"
              className={styles.debug}
              data-bubble-avoid="6"
              aria-pressed={debugOpen}
              aria-keyshortcuts="Control+Shift+D"
              onClick={toggleDebug}
            >
              DEBUG
            </button>
          )}
          <SoundControl />
        </div>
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
