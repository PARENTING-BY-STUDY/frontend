import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { useDebugStore } from '../../../store/debugStore'
import { useIsDeveloper } from '../../../utils/developer'

// 기존 /debug 주소 호환용: 디버그 서랍을 열고 메인 방 화면으로 돌아간다.
export default function DebugPage() {
  const navigate = useNavigate()
  const developer = useIsDeveloper()
  const setOpen = useDebugStore((state) => state.setOpen)

  useEffect(() => {
    if (import.meta.env.DEV && developer) setOpen(true)
    navigate('/main', { replace: true })
  }, [developer, navigate, setOpen])

  return null
}
