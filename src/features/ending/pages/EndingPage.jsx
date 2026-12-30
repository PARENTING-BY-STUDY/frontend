import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import Button from '../../../components/Button'
import ConnectionDialog from '../../../components/ConnectionDialog'
import Loading from '../../../components/Loading'
import Paper from '../../../components/Paper'
import { useEntry } from '../../../hooks/useGame'
import { useDebugStore } from '../../../store/debugStore'
import { pace } from '../../../store/paceStore'
import { useIsDeveloper } from '../../../utils/developer'
import Grade from '../components/Grade'
import LockedCard from '../components/LockedCard'
import { useEndedGame, useEnding } from '../hooks/useEnding'
import styles from './EndingPage.module.css'

const CURTAIN_MS = 400

const ARTS = import.meta.glob('../../../assets/images/endings/EN-*.webp', {
  eager: true,
  import: 'default',
})

// 진로 → 엔딩 그림 번호. 그림 파일이 없으면 번호가 적힌 빗금 칸을 보여 준다.
const ART_CODES = {
  마왕: 'EN-01',
  여왕: 'EN-02',
  왕궁마법사: 'EN-03',
  재상: 'EN-04',
  재판관: 'EN-05',
  기사: 'EN-06',
  작가: 'EN-07',
  가정교사: 'EN-08',
  농부: 'EN-09',
  무직: 'EN-10',
}

function EndingPreview({ preview, daughterName, onExit }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setOpen(true), pace(CURTAIN_MS))
    return () => clearTimeout(timer)
  }, [])

  const { job, grade, lockedJob } = preview
  const code = ART_CODES[job]
  const art = ARTS[`../../../assets/images/endings/${code}.webp`]

  return (
    <div
      className={`${styles.stage} ${art ? styles.art : ''} ${open ? styles.open : ''}`}
      style={art ? { backgroundImage: `url(${art})` } : undefined}
    >
      <div className={`${styles.curtain} ${styles.left}`} />
      <div className={`${styles.curtain} ${styles.right}`} />
      {!art && (
        <div className={styles.missing}>
          <span>
            <b>{code}</b>
            <br />
            {job} 엔딩 그림
          </span>
        </div>
      )}
      <Paper className={styles.caption}>
        <Grade grade={grade} />
        <h2>
          {daughterName} · {job} (미리보기)
        </h2>
        <Button primary onClick={onExit}>
          방으로 돌아가기
        </Button>
      </Paper>
      {lockedJob && <LockedCard job={lockedJob} />}
    </div>
  )
}

export default function EndingPage() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const entry = useEntry()
  const developer = useIsDeveloper()
  const previewEnding = useDebugStore((debug) => debug.previewEnding)
  const clearPreviewEnding = useDebugStore((debug) => debug.clearPreviewEnding)
  const isPreview = Boolean(import.meta.env.DEV && developer && previewEnding)

  // 엔딩이 정해진 딸은 진입 조회에서 빠진다. 들어올 때의 gameId를 주소 기록에 남겨 새로고침해도 잇는다.
  const [firstGameId] = useState(() => state?.gameId ?? entry.data?.gameId ?? null)
  const gameId = firstGameId ?? entry.data?.gameId ?? null
  const ending = useEnding(isPreview ? null : gameId)
  const game = useEndedGame(gameId)
  const [open, setOpen] = useState(false)
  const ready = Boolean(ending.data && game.data)

  useEffect(() => () => clearPreviewEnding(), [clearPreviewEnding])

  useEffect(() => {
    if (isPreview || gameId === null || state?.gameId === gameId) return
    navigate('/ending', { replace: true, state: { ...state, gameId } })
  }, [gameId, isPreview, navigate, state])

  useEffect(() => {
    if (isPreview || !ready) return undefined
    const timer = setTimeout(() => setOpen(true), pace(CURTAIN_MS))
    return () => clearTimeout(timer)
  }, [isPreview, ready])

  if (isPreview) {
    return (
      <EndingPreview
        key={`${previewEnding.job}-${previewEnding.lockedJob ?? ''}`}
        preview={previewEnding}
        daughterName={game.data?.daughter?.name ?? '딸'}
        onExit={() => {
          clearPreviewEnding()
          navigate('/main')
        }}
      />
    )
  }

  if (ending.error?.businessCode === 'ENDING_NOT_DECIDED') return <Navigate to="/main" replace />

  const failed = [entry, ending, game].filter(({ error, data }) => error && !data)
  if (failed.length > 0) {
    return (
      <ConnectionDialog onRetry={() => failed.forEach(({ refetch }) => refetch())} />
    )
  }
  if (entry.isSuccess && gameId === null) return <Navigate to="/title" replace />
  if (!ready || !entry.data) return <Loading />

  const { job, grade } = ending.data.ending
  const locked = ending.data.lockedEndings[0]
  const code = ART_CODES[job]
  const art = ARTS[`../../../assets/images/endings/${code}.webp`]

  return (
    <div
      className={`${styles.stage} ${art ? styles.art : ''} ${open ? styles.open : ''}`}
      style={art ? { backgroundImage: `url(${art})` } : undefined}
    >
      <div className={`${styles.curtain} ${styles.left}`} />
      <div className={`${styles.curtain} ${styles.right}`} />
      {!art && (
        <div className={styles.missing}>
          <span>
            <b>{code}</b>
            <br />
            {job} 엔딩 그림
          </span>
        </div>
      )}
      <Paper className={styles.caption}>
        <Grade grade={grade} />
        <h2>
          {game.data.daughter.name} · {job}
        </h2>
        <Button primary onClick={() => navigate('/title')}>
          타이틀
        </Button>
        {/* 무료 회원의 엔딩은 한 번이라 새 딸은 구독 화면으로 간다. */}
        <Button
          onClick={() => navigate(entry.data.subscribed ? '/title' : '/settings?tab=sub')}
        >
          새 딸
        </Button>
      </Paper>
      {locked && <LockedCard job={locked.job} />}
    </div>
  )
}
