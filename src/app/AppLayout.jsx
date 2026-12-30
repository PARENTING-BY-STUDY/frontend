import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { Outlet, useLocation, useMatches, useNavigate } from 'react-router'
import Stage from '../components/Stage'
import DebugDrawer from '../features/debug/components/DebugDrawer'
import { useAuthStore } from '../store/authStore'
import { useDebugStore } from '../store/debugStore'
import { useIsDeveloper } from '../utils/developer'
import styles from './AppLayout.module.css'
import StageHeader from './StageHeader'
import { useAnimationPace } from './useAnimationPace'

export default function AppLayout() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { pathname, state } = useLocation()
  const { dim = 0, exit = true } = useMatches().at(-1)?.handle ?? {}
  const endedBy = useAuthStore((auth) => auth.endedBy)
  const developer = useIsDeveloper()
  const debugOpen = useDebugStore((debug) => debug.open)

  useAnimationPace()

  useEffect(() => {
    if (!endedBy) return
    queryClient.clear()
    navigate('/login', { replace: true })
  }, [endedBy, navigate, queryClient])

  const showDebugDrawer = import.meta.env.DEV && developer && debugOpen

  return (
    <Stage bottomSlot={showDebugDrawer ? <DebugDrawer /> : null}>
      <div className={styles.room} />
      <div className={styles.dim} style={{ opacity: dim }} />
      {/* state.seamless: 앞 화면과 그림이 이어져서 나타나는 효과를 뺀다. */}
      <div
        key={pathname}
        className={styles.screen}
        style={state?.seamless ? { animation: 'none' } : undefined}
      >
        <Outlet />
      </div>
      <StageHeader exit={exit} />
    </Stage>
  )
}
