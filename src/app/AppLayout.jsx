import { useEffect } from 'react'
import { Outlet, useNavigate } from 'react-router'
import Stage from '../components/Stage'
import { useAuthStore } from '../store/authStore'

export default function AppLayout() {
  const navigate = useNavigate()
  const endedBy = useAuthStore((state) => state.endedBy)

  useEffect(() => {
    if (endedBy) navigate('/login', { replace: true })
  }, [endedBy, navigate])

  return (
    <Stage>
      <Outlet />
    </Stage>
  )
}
