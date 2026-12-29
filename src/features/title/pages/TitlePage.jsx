import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import Dialog from '../../../components/Dialog'
import HouseFront from '../../../components/HouseFront'
import Loading from '../../../components/Loading'
import { useEntry } from '../../../hooks/useGame'

const KNOCK_MS = 1300
const SWING_MS = 750
const WALK_MS = 1700

const NEXT_PATHS = {
  MAIN: '/main',
  CREATE_DAUGHTER: '/daughters/new',
  SUBSCRIPTION: '/settings?tab=sub',
}

// 문이 열리고 카메라가 방으로 들어간다. 다음 화면은 서버의 진입 상태가 정한다.
export default function TitlePage() {
  const navigate = useNavigate()
  const entry = useEntry()
  const [step, setStep] = useState('closed')
  const [arrived, setArrived] = useState(false)
  // TODO(AUTH-API-015): 탈퇴 유예(WITHDRAWAL_PENDING) 안내 화면이 생기면 연결한다. 그전에는 문을 열지 않는다.
  const nextPath = NEXT_PATHS[entry.data?.nextScreen]
  const blocked = entry.isError || (entry.isSuccess && !entry.isFetching && !nextPath)

  // 누르지 않아도 잠깐 뒤 문이 열린다.
  useEffect(() => {
    if (step !== 'closed' || blocked) return undefined
    const timer = setTimeout(() => setStep('open'), KNOCK_MS)
    return () => clearTimeout(timer)
  }, [step, blocked])

  useEffect(() => {
    if (step !== 'open') return undefined
    const timer = setTimeout(() => setStep('near'), SWING_MS)
    return () => clearTimeout(timer)
  }, [step])

  useEffect(() => {
    if (step !== 'near') return undefined
    const timer = setTimeout(() => setArrived(true), WALK_MS)
    return () => clearTimeout(timer)
  }, [step])

  // 이전에 받아 둔 값이 아니라 이번에 새로 받은 진입 상태로 이동한다.
  useEffect(() => {
    if (!arrived || !nextPath || entry.isFetching) return
    // 문 너머로 보이던 방이 그대로 이어진다.
    navigate(nextPath, { replace: true, state: { seamless: true } })
  }, [arrived, nextPath, entry.isFetching, navigate])

  const backToDoor = () => {
    setArrived(false)
    setStep('closed')
    entry.refetch()
  }

  return (
    <>
      <HouseFront step={step} onOpenDoor={() => !blocked && step === 'closed' && setStep('open')} />
      {arrived && entry.isFetching && <Loading />}
      {entry.isError && !entry.isFetching && (
        <Dialog
          title="연결 문제"
          actions={[
            { label: '다시 시도', primary: true, onClick: () => entry.refetch() },
            { label: '타이틀로', onClick: backToDoor },
          ]}
        />
      )}
    </>
  )
}
