import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import Button from '../../../components/Button'
import ConnectionDialog from '../../../components/ConnectionDialog'
import Daughter from '../../../components/Daughter'
import Dialog from '../../../components/Dialog'
import Loading from '../../../components/Loading'
import RetryNotice from '../../../components/RetryNotice'
import { useGame } from '../../../hooks/useGame'
import EventCard from '../components/EventCard'
import RunawayLetter from '../components/RunawayLetter'
import { useAdvanceRunawayMonth, useReturnFromRunaway } from '../hooks/useRunaway'
import { pace } from '../../../store/paceStore'
import styles from './RunawayPage.module.css'

const KNOCK_MS = 600

const signed = (value) => (value > 0 ? `+${value}` : `−${Math.abs(value)}`)

export default function RunawayPage() {
  const navigate = useNavigate()
  const { gameId, game, noGame, isLoading, error, refetch } = useGame()
  const [step, setStep] = useState('room') // room → letter → home
  const [knocking, setKnocking] = useState(false)
  const knockTimer = useRef(null)
  const advance = useAdvanceRunawayMonth()
  const comeBack = useReturnFromRunaway()

  useEffect(() => () => clearTimeout(knockTimer.current), [])

  if (isLoading) return <Loading />
  if (error && !game) return <ConnectionDialog onRetry={refetch} />
  if (noGame) return <Navigate to="/title" replace />
  if (!game.runaway && !comeBack.isSuccess) {
    return game.ending ? (
      <Navigate to="/ending" replace state={{ gameId }} />
    ) : (
      <Navigate to="/main" replace />
    )
  }

  const { name, age } = game.daughter

  const sendAdvance = (request) => {
    if (advance.isPending || knocking) return
    advance.mutate(request, {
      onSuccess: (result) => {
        if (result.ending) {
          navigate('/ending', { replace: true, state: { gameId } })
          return
        }
        if (!result.runaway.returnAvailable) return
        setKnocking(true)
        knockTimer.current = setTimeout(() => setStep('home'), pace(KNOCK_MS))
      },
      onError: ({ businessCode }) => {
        if (businessCode === 'RUNAWAY_RETURN_REQUIRED') setStep('home')
        // 달이 어긋나거나 이미 끝난 가출이면 새로 불러온 게임 조회가 화면을 맞춘다.
      },
    })
  }

  const sendReturn = (request) => {
    if (comeBack.isPending) return
    comeBack.mutate(request, {
      onError: ({ businessCode }) => {
        if (businessCode !== 'RUNAWAY_NOT_ENDED') return
        setKnocking(false)
        setStep('letter')
      },
    })
  }

  if (step === 'home') {
    return (
      <>
        <div className={styles.light} />
        <EventCard
          className={styles.home}
          tone="cold"
          icon="IC-23"
          title="복귀"
          line={comeBack.isSuccess ? '…이번만 봐주는 거야.' : '…배고파서 온 거야. 착각하지 마.'}
          actions={
            <>
              {comeBack.error?.retryable && (
                <RetryNotice onRetry={() => sendReturn(comeBack.variables)} />
              )}
              <Button
                primary
                disabled={comeBack.isPending}
                onClick={() => sendReturn({ gameId, key: crypto.randomUUID() })}
              >
                다시 함께하기
              </Button>
            </>
          }
        />
        <Daughter
          x={0}
          age={age}
          face={comeBack.isSuccess ? 'sad' : 'angry'}
          style={{ left: 90, transform: 'scaleX(-1)' }}
        />
        {comeBack.isSuccess && (
          <Dialog
            title={`스트레스 ${signed(comeBack.data.stressDelta)}`}
            actions={[
              {
                label: '확인',
                primary: true,
                onClick: () => navigate('/main', { replace: true }),
              },
            ]}
          />
        )}
      </>
    )
  }

  return (
    <div className={styles.emptyRoom}>
      {step === 'room' ? (
        <button
          type="button"
          className={`tip ${styles.sealed}`}
          data-tip="편지"
          aria-label="편지"
          onClick={() => setStep('letter')}
        />
      ) : (
        <RunawayLetter
          name={name}
          month={game.month}
          busy={advance.isPending || knocking}
          failed={Boolean(advance.error?.retryable)}
          onNext={() =>
            sendAdvance({
              gameId,
              fromYear: game.year,
              fromMonth: game.month,
              key: crypto.randomUUID(),
            })
          }
          onRetry={() => sendAdvance(advance.variables)}
        />
      )}
    </div>
  )
}
