import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import ConnectionDialog from '../../../components/ConnectionDialog'
import Loading from '../../../components/Loading'
import { EMOTIONS, STATS } from '../../../constants/game'
import { useGame } from '../../../hooks/useGame'
import StatField from '../components/StatField'
import { useDebugAction } from '../hooks/useDebugAction'
import { SPEEDS, usePaceStore } from '../../../store/paceStore'
import { useIsDeveloper } from '../../../utils/developer'
import styles from './DebugPage.module.css'

const TABS = [
  { id: 'state', name: '상태' },
  { id: 'time', name: '시간' },
  { id: 'event', name: '이벤트' },
  { id: 'end', name: '엔딩' },
]
const YEARS = [1, 2, 3, 4, 5, 6]
const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
const FESTIVAL_MONTH = 10
const FESTIVAL_EVENTS = [
  { kind: 'SPEED_BINGO', name: '스피드 빙고' },
  { kind: 'PINPOINT', name: '핀포인트' },
  { kind: 'SPEED_BELL', name: '스피드벨' },
  { kind: 'WORD_PUZZLE', name: '워드 퍼즐' },
]

function DebugDrawer() {
  const navigate = useNavigate()
  const { gameId, game, noGame, isLoading, error, refetch } = useGame()
  const [tab, setTab] = useState('state')
  const [log, setLog] = useState([])
  const debug = useDebugAction()
  const developer = useIsDeveloper()
  const { speed, setSpeed } = usePaceStore()

  if (isLoading) return <Loading />
  if (error && !game) {
    return (
      <ConnectionDialog onRetry={refetch} />
    )
  }
  if (noGame) return <Navigate to="/title" replace />

  const write = (text, bad = false) =>
    setLog((lines) => [{ time: new Date().toLocaleTimeString(), text, bad }, ...lines])

  const run = (request) => {
    if (debug.isPending) return
    debug.mutate(request, {
      onSuccess: request.onDone,
      onError: ({ message }) => write(message, true),
    })
  }
  const start = (action, body, onDone) =>
    run({ action, gameId, body, key: crypto.randomUUID(), onDone })

  const inject = ({ key, name }, value) => {
    const body = key === 'stress' || key === 'affection' ? { [key]: value } : { stats: [{ code: key, value }] }
    start('injectStats', body, () => write(`${name} = ${value}`))
  }

  const jump = (year, month) =>
    start('jumpTime', { year, month }, (result) => {
      write(`${result.year}년차 ${result.month}월`)
      if (result.month === FESTIVAL_MONTH) navigate('/festival')
    })

  const judgeRunaway = () =>
    start('runJudgment', { type: 'RUNAWAY' }, ({ result }) => {
      if (result.runaway) navigate('/runaway')
      else write('가출 없음')
    })

  const judgeEnding = () =>
    start('runJudgment', { type: 'ENDING' }, () => navigate('/ending', { state: { gameId } }))

  const runFestival = (eventKind) =>
    start('runFestival', { eventKind }, () => navigate('/festival'))

  const action = (label, onClick, primary = false) => (
    <button
      key={label}
      type="button"
      className={`${styles.button} ${primary ? styles.primary : ''}`}
      disabled={debug.isPending}
      onClick={onClick}
    >
      {label}
    </button>
  )

  return (
    <section className={styles.drawer} aria-label="디버그">
      <nav className={styles.nav}>
        <b>DEBUG</b>
        {TABS.map(({ id, name }) => (
          <button key={id} type="button" aria-pressed={id === tab} onClick={() => setTab(id)}>
            {name}
          </button>
        ))}
      </nav>
      <div className={styles.body}>
        <button type="button" className={styles.close} onClick={() => navigate('/main')}>
          닫기
        </button>
        {tab === 'state' && (
          <>
            <h4>상태</h4>
            <div className={styles.grid}>
              {STATS.map((stat) => (
                <StatField
                  key={`${stat.key}-${game.stats[stat.key]}`}
                  name={stat.name}
                  max={stat.max}
                  value={game.stats[stat.key]}
                  onCommit={(value) => inject(stat, value)}
                />
              ))}
            </div>
            <p className={styles.muted}>
              감정 <b>{EMOTIONS[game.emotion]?.name}</b> · 나이 {game.daughter.age}세
            </p>
          </>
        )}
        {tab === 'time' && (
          <>
            <h4>시간</h4>
            <div className={styles.grid}>
              <label>
                연차
                <select
                  value={game.year}
                  onChange={(event) => jump(Number(event.target.value), game.month)}
                >
                  {YEARS.map((year) => (
                    <option key={year}>{year}</option>
                  ))}
                </select>
              </label>
              <label>
                월
                <select
                  value={game.month}
                  onChange={(event) => jump(game.year, Number(event.target.value))}
                >
                  {MONTHS.map((month) => (
                    <option key={month}>{month}</option>
                  ))}
                </select>
              </label>
            </div>
            <p>
              {action('수확제로 (10월)', () => jump(game.year, FESTIVAL_MONTH))}
              {action('6년차 12월로', () => jump(6, 12))}
            </p>
            {developer && (
              <p>
                <span className={styles.muted}>연출 배속 · 제한 시간은 그대로</span>{' '}
                {SPEEDS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={`${styles.button} ${value === speed ? styles.primary : ''}`}
                    aria-pressed={value === speed}
                    onClick={() => setSpeed(value)}
                  >
                    {value}배
                  </button>
                ))}
              </p>
            )}
          </>
        )}
        {tab === 'event' && (
          <>
            <h4>이벤트</h4>
            <p>{action('가출 발동', judgeRunaway)}</p>
            <p>
              <span className={styles.muted}>수확제 바로 시작</span>{' '}
              {FESTIVAL_EVENTS.map(({ kind, name }) => action(name, () => runFestival(kind)))}
            </p>
          </>
        )}
        {tab === 'end' && (
          <>
            <h4>엔딩</h4>
            <p>{action('엔딩 판정', judgeEnding, true)}</p>
          </>
        )}
        <h4>변화 기록</h4>
        <div className={styles.log} role="log">
          {log.length === 0 && '—'}
          {log.map(({ time, text, bad }, index) => (
            <div key={log.length - index} className={bad ? styles.bad : undefined}>
              {time}  {text}
            </div>
          ))}
        </div>
        {debug.error?.retryable && (
          <p>{action('다시 시도', () => run(debug.variables))}</p>
        )}
      </div>
    </section>
  )
}

// 개발 환경에서만 여는 도구
export default function DebugPage() {
  return import.meta.env.DEV ? <DebugDrawer /> : <Navigate to="/main" replace />
}
