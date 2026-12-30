import { useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { SCREENS } from '../../../app/screens'
import { EMOTIONS, STATS } from '../../../constants/game'
import { gameKeys, useEntry, useGame } from '../../../hooks/useGame'
import { useAuthStore } from '../../../store/authStore'
import {
  DEFAULT_DRAWER_HEIGHT,
  MAX_DRAWER_HEIGHT,
  MIN_DRAWER_HEIGHT,
  useDebugStore,
} from '../../../store/debugStore'
import { SPEEDS, usePaceStore } from '../../../store/paceStore'
import {
  AGE_OPTIONS,
  BAG_OPTIONS,
  evaluateEndings,
  FACE_OPTIONS,
  HAIR_OPTIONS,
  SCREEN_GROUP_NAMES,
  STAT_PRESETS,
  WEAR_OPTIONS,
} from '../constants/debugPresets'
import { useDebugAction } from '../hooks/useDebugAction'
import styles from './DebugDrawer.module.css'
import StatField from './StatField'

const TABS = [
  { id: 'state', name: '상태' },
  { id: 'time', name: '시간' },
  { id: 'event', name: '이벤트' },
  { id: 'end', name: '엔딩' },
  { id: 'girl', name: '딸 모습' },
  { id: 'screen', name: '화면 이동' },
  { id: 'test', name: '테스트' },
  { id: 'preset', name: '프리셋 · 기록' },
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

const HEIGHT_PRESETS = [
  { label: '작게', value: 230 },
  { label: '기본', value: DEFAULT_DRAWER_HEIGHT },
  { label: '크게', value: 480 },
]

const formatError = (error) => {
  const code = [error?.statusCode, error?.businessCode].filter(Boolean).join(' ')
  return code ? `[${code}] ${error.message}` : error?.message ?? '요청에 실패했습니다.'
}

export default function DebugDrawer() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const queryClient = useQueryClient()
  const entry = useEntry()
  const { gameId, game } = useGame({ keep: true })
  const debug = useDebugAction()
  const { speed, setSpeed } = usePaceStore()

  const height = useDebugStore((state) => state.height)
  const tab = useDebugStore((state) => state.tab)
  const look = useDebugStore((state) => state.look)
  const slowNetwork = useDebugStore((state) => state.slowNetwork)
  const errorMode = useDebugStore((state) => state.errorMode)
  const snapshots = useDebugStore((state) => state.snapshots)
  const logs = useDebugStore((state) => state.logs)

  const setOpen = useDebugStore((state) => state.setOpen)
  const setHeight = useDebugStore((state) => state.setHeight)
  const setTab = useDebugStore((state) => state.setTab)
  const setLook = useDebugStore((state) => state.setLook)
  const resetLook = useDebugStore((state) => state.resetLook)
  const setSlowNetwork = useDebugStore((state) => state.setSlowNetwork)
  const setErrorMode = useDebugStore((state) => state.setErrorMode)
  const setPreviewStatus = useDebugStore((state) => state.setPreviewStatus)
  const setPreviewEnding = useDebugStore((state) => state.setPreviewEnding)
  const clearPreviewEnding = useDebugStore((state) => state.clearPreviewEnding)
  const saveSnapshot = useDebugStore((state) => state.saveSnapshot)
  const addLog = useDebugStore((state) => state.addLog)
  const clearLogs = useDebugStore((state) => state.clearLogs)

  const subscribed = Boolean(entry.data?.subscribed)
  const hasGame = Boolean(gameId && game)
  const hasLookOverride = Object.values(look).some((value) => value !== null)
  const hasTestOverride = slowNetwork || errorMode !== 'off' || speed !== 1

  const endingEval = useMemo(() => evaluateEndings(game, subscribed), [game, subscribed])

  const screenGroups = useMemo(() => {
    const groups = {}
    for (const screen of SCREENS) {
      if (screen.path === '/debug') continue
      const groupKey = screen.code[0]
      if (!groups[groupKey]) groups[groupKey] = []
      groups[groupKey].push(screen)
    }
    return Object.entries(groups)
  }, [])

  const startResize = (event) => {
    event.preventDefault()
    const startY = event.clientY
    const startHeight = height
    const onMove = (moveEvent) => {
      const next = startHeight + (startY - moveEvent.clientY)
      setHeight(Math.max(MIN_DRAWER_HEIGHT, Math.min(MAX_DRAWER_HEIGHT, next)))
    }
    const onUp = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  const run = (request) => {
    if (debug.isPending) return
    debug.mutate(request, {
      onSuccess: request.onDone,
      onError: (error) => addLog(formatError(error), true),
    })
  }

  const start = (action, body, onDone, extra = {}) => {
    if (!gameId) {
      addLog('진행 중인 딸 회차가 없습니다.', true)
      return
    }
    run({ action, gameId, body, key: crypto.randomUUID(), onDone, ...extra })
  }

  const injectOne = ({ key, name }, value) => {
    const body =
      key === 'stress' || key === 'affection' ? { [key]: value } : { stats: [{ code: key, value }] }
    start('injectStats', body, () => addLog(`${name} = ${value}`))
  }

  const injectAll = (label, values) => {
    const body = {
      stats: [
        { code: 'knowledge', value: values.knowledge },
        { code: 'logic', value: values.logic },
        { code: 'agility', value: values.agility },
        { code: 'sensitivity', value: values.sensitivity },
      ],
      stress: values.stress,
      affection: values.affection,
    }
    start('injectStats', body, () => addLog(`일괄 주입: ${label}`))
  }

  const jump = (year, month) =>
    start('jumpTime', { year, month }, (result) => {
      addLog(`${result.year}년차 ${result.month}월로 이동`)
      if (result.month === FESTIVAL_MONTH) navigate('/festival')
      else if (pathname.startsWith('/festival')) navigate('/main')
    })

  const jumpNextMonth = () => {
    if (!game) return
    if (game.year === 6 && game.month === 12) {
      addLog('이미 마지막 달(6년차 12월)입니다.', true)
      return
    }
    const nextYear = game.month === 12 ? game.year + 1 : game.year
    const nextMonth = game.month === 12 ? 1 : game.month + 1
    jump(nextYear, nextMonth)
  }

  const judgeRunaway = () =>
    start('runJudgment', { type: 'RUNAWAY' }, ({ result }) => {
      if (result.runaway) {
        addLog(`가출 발동 (${result.durationMonths}개월)`)
        navigate('/runaway')
      } else {
        addLog('가출 미발생')
      }
    })

  const judgeEnding = () => {
    clearPreviewEnding()
    start('runJudgment', { type: 'ENDING' }, ({ result }) => {
      addLog(`엔딩 확정: ${result.endingId} (${result.grade})`)
      navigate('/ending', { state: { gameId } })
    })
  }

  const startFestival = (eventKind, name) => {
    if (!gameId || !game) {
      addLog('진행 중인 딸 회차가 없습니다.', true)
      return
    }
    run({
      action: 'startFestivalAuto',
      gameId,
      year: game.year,
      currentMonth: game.month,
      eventKind,
      jumpKey: crypto.randomUUID(),
      key: crypto.randomUUID(),
      onDone: () => {
        addLog(
          game.month === FESTIVAL_MONTH
            ? `수확제 시작: ${name}`
            : `10월 이동 후 수확제 시작: ${name}`,
        )
        navigate('/festival')
      },
    })
  }

  const previewStatusScreen = (emotionKey, label) => {
    setPreviewStatus(emotionKey)
    addLog(`상태 이벤트 미리보기: ${label}`)
    navigate('/status-event')
  }

  const previewEndingScreen = (row) => {
    const lockedJob = !subscribed && row.paid ? row.job : null
    setPreviewEnding({ job: row.job, grade: row.grade, lockedJob })
    addLog(`엔딩 화면 미리보기: ${row.job} (${row.grade}) · DB 미변경`)
    navigate('/ending')
  }

  const simulateSessionEnd = (code, label) => {
    addLog(`세션 안내 시뮬레이션: ${label}`)
    useAuthStore.getState().endSession(code)
  }

  const refreshServerData = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: gameKeys.entry }),
      queryClient.invalidateQueries({ queryKey: gameKeys.game }),
      queryClient.invalidateQueries({ queryKey: gameKeys.documents }),
    ])
    addLog('서버 상태(진입·게임·자료) 새로고침 완료')
  }

  const slotsLeft =
    game?.schedule?.slots?.filter(({ status }) => status !== 'COMPLETED').length ?? null
  const latestLog = logs[0]

  const actionButton = (label, onClick, { primary = false, danger = false, disabled = false } = {}) => (
    <button
      key={label}
      type="button"
      className={`${styles.button} ${primary ? styles.primary : ''} ${danger ? styles.danger : ''}`}
      disabled={debug.isPending || disabled}
      onClick={onClick}
    >
      {label}
    </button>
  )

  return (
    <section
      className={styles.drawer}
      style={{ height }}
      aria-label="디버그 서랍"
    >
      <div
        className={styles.resizer}
        title="위아래로 드래그해 서랍 높이 조절"
        onPointerDown={startResize}
      />
      <div className={styles.shell}>
        <nav className={styles.nav} aria-label="디버그 탭">
          <div className={styles.brand}>
            <span>DEBUG</span>
            <span>Ctrl+Shift+D</span>
          </div>
          {TABS.map(({ id, name }) => {
            const activeDot =
              (id === 'girl' && hasLookOverride) || (id === 'test' && hasTestOverride)
            return (
              <button
                key={id}
                type="button"
                aria-pressed={id === tab}
                onClick={() => setTab(id)}
              >
                <span>{name}</span>
                {activeDot && <span className={styles.dot} aria-hidden="true" />}
              </button>
            )
          })}
        </nav>

        <div className={styles.main}>
          <header className={styles.topbar}>
            <div className={styles.summary}>
              {hasGame ? (
                <>
                  <strong>{game.daughter.name}</strong>
                  <span className={styles.tag}>
                    {game.year}년차 {game.month}월 · {game.daughter.age}세
                  </span>
                  <span className={styles.tag}>
                    감정 {EMOTIONS[game.emotion]?.name ?? game.emotion}
                  </span>
                  <span className={styles.tag}>{game.gold.toLocaleString()}G</span>
                  {slotsLeft !== null && <span className={styles.tag}>남은 칸 {slotsLeft}</span>}
                  <span className={styles.tag}>{subscribed ? '구독' : '무료'}</span>
                  {game.runaway && <span className={`${styles.tag} ${styles.tagBad}`}>가출 중</span>}
                  {game.ending && <span className={`${styles.tag} ${styles.tagWarn}`}>엔딩 확정</span>}
                </>
              ) : (
                <span className={styles.muted}>진행 중인 딸 없음 · 화면 이동·테스트 탭 사용 가능</span>
              )}
              {slowNetwork && <span className={`${styles.tag} ${styles.tagWarn}`}>느린 연결</span>}
              {errorMode !== 'off' && (
                <span className={`${styles.tag} ${styles.tagBad}`}>
                  오류 흉내: {errorMode === 'screen' ? '조회 실패' : '전송 실패'}
                </span>
              )}
            </div>

            <div className={styles.controls}>
              {HEIGHT_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  className={styles.toolBtn}
                  onClick={() => setHeight(preset.value)}
                >
                  {preset.label}
                </button>
              ))}
              <button
                type="button"
                className={styles.toolBtn}
                onClick={() => setOpen(false)}
              >
                닫기
              </button>
            </div>
          </header>

          <div className={styles.body}>
            {tab === 'state' && (
              <>
                <h4>수치 주입 (DBG-API-002 · 방 화면 실시간 반영)</h4>
                {!hasGame ? (
                  <p className={styles.notice}>딸이 생성된 회차에서 스탯을 주입할 수 있습니다.</p>
                ) : (
                  <>
                    <div className={styles.grid3}>
                      {STATS.map((stat) => (
                        <StatField
                          key={`${stat.key}-${game.stats[stat.key]}`}
                          name={stat.name}
                          max={stat.max}
                          value={game.stats[stat.key]}
                          onCommit={(value) => injectOne(stat, value)}
                        />
                      ))}
                    </div>
                    <div className={styles.section}>
                      <h4>원클릭 일괄 프리셋 (6개 수치 한 번에 주입)</h4>
                      <div className={styles.row}>
                        {STAT_PRESETS.map((preset) =>
                          actionButton(preset.name, () => injectAll(preset.name, preset.values)),
                        )}
                      </div>
                    </div>
                  </>
                )}
              </>
            )}

            {tab === 'time' && (
              <>
                <h4>연차 · 월 이동 (DBG-API-001)</h4>
                {!hasGame ? (
                  <p className={styles.notice}>딸이 생성된 회차에서 시간을 이동할 수 있습니다.</p>
                ) : (
                  <>
                    <div className={styles.grid2}>
                      <label className={styles.selectLabel}>
                        연차
                        <select
                          value={game.year}
                          disabled={debug.isPending}
                          onChange={(event) => jump(Number(event.target.value), game.month)}
                        >
                          {YEARS.map((year) => (
                            <option key={year} value={year}>
                              {year}년차 ({11 + year}세)
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className={styles.selectLabel}>
                        월
                        <select
                          value={game.month}
                          disabled={debug.isPending}
                          onChange={(event) => jump(game.year, Number(event.target.value))}
                        >
                          {MONTHS.map((month) => (
                            <option key={month} value={month}>
                              {month}월{month === FESTIVAL_MONTH ? ' (수확제)' : ''}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <div className={styles.row}>
                      <span className={styles.rowLabel}>빠른 이동</span>
                      {actionButton('다음 달 (+1)', jumpNextMonth)}
                      {actionButton('수확제로 (10월)', () => jump(game.year, FESTIVAL_MONTH), {
                        primary: true,
                      })}
                      {actionButton('6년차 12월로', () => jump(6, 12))}
                      {actionButton('1년차 1월로', () => jump(1, 1))}
                    </div>
                  </>
                )}

                <div className={styles.section}>
                  <h4>연출 배속 (클라이언트 전용 · 퀴즈 제한 시간은 그대로)</h4>
                  <div className={styles.row}>
                    {SPEEDS.map((value) => (
                      <button
                        key={value}
                        type="button"
                        className={`${styles.button} ${value === speed ? styles.primary : ''}`}
                        aria-pressed={value === speed}
                        onClick={() => {
                          setSpeed(value)
                          addLog(`연출 배속 ${value}배`)
                        }}
                      >
                        {value}배
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {tab === 'event' && (
              <>
                <h4>서버 이벤트 실행 (DBG-API-003 · DBG-API-004)</h4>
                {!hasGame ? (
                  <p className={styles.notice}>딸이 생성된 회차에서 서버 이벤트를 실행할 수 있습니다.</p>
                ) : (
                  <>
                    <div className={styles.row}>
                      <span className={styles.rowLabel}>가출 판정</span>
                      {actionButton('가출 즉시 발동', judgeRunaway, { danger: true })}
                      <span className={styles.muted}>스트레스 조건 없이 서버 가출 회차 생성</span>
                    </div>
                    <div className={styles.row}>
                      <span className={styles.rowLabel}>수확제 시작</span>
                      {FESTIVAL_EVENTS.map(({ kind, name }) =>
                        actionButton(name, () => startFestival(kind, name)),
                      )}
                      <span className={styles.muted}>
                        {game.month === FESTIVAL_MONTH
                          ? '현재 10월 · 바로 종목 시작'
                          : '현재 10월 아님 · 10월 자동 이동 후 시작'}
                      </span>
                    </div>
                  </>
                )}

                <div className={styles.section}>
                  <h4>상태 · 세션 화면 미리보기 (클라이언트 전용)</h4>
                  <div className={styles.row}>
                    <span className={styles.rowLabel}>상태 이벤트</span>
                    {actionButton('우울 이벤트 보기', () => previewStatusScreen('DEPRESSED', '우울'), {
                      disabled: !hasGame,
                    })}
                    {actionButton('화남 이벤트 보기', () => previewStatusScreen('ANGRY', '화남'), {
                      disabled: !hasGame,
                    })}
                  </div>
                  <div className={styles.row}>
                    <span className={styles.rowLabel}>세션 끊김</span>
                    {actionButton('다른 기기 로그인 안내', () =>
                      simulateSessionEnd('SESSION_REPLACED', '다른 기기 로그인'),
                    )}
                    {actionButton('24시간 로그인 만료 안내', () =>
                      simulateSessionEnd('AUTH_TOKEN_EXPIRED', '24시간 로그인 만료'),
                    )}
                    <span className={styles.muted}>실제 로그아웃되어 로그인 화면 안내를 확인합니다</span>
                  </div>
                </div>
              </>
            )}

            {tab === 'end' && (
              <>
                <div className={styles.row}>
                  <h4 style={{ margin: 0 }}>
                    엔딩 판정 · 10종 조건 미리보기 ({subscribed ? '구독 계정' : '무료 계정'})
                  </h4>
                  {actionButton('실제 서버 엔딩 판정 실행', judgeEnding, {
                    primary: true,
                    disabled: !hasGame,
                  })}
                </div>
                <p className={styles.muted}>
                  실제 판정은 DB에 저장되어 회차가 종료(ENDED)됩니다. 화면만 확인하려면 오른쪽 ‘미리보기’를 누르세요.
                </p>
                {!hasGame ? (
                  <p className={styles.notice}>딸이 생성된 회차에서 현재 스탯 기준 조건표를 볼 수 있습니다.</p>
                ) : (
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>등급</th>
                        <th>진로</th>
                        <th>충족 조건 (현재 스탯 기준)</th>
                        <th>예상</th>
                        <th>화면</th>
                      </tr>
                    </thead>
                    <tbody>
                      {endingEval.rows.map((row, index) => (
                        <tr key={row.key}>
                          <td className={styles.muted}>{index}</td>
                          <td>
                            <strong>{row.grade}</strong>
                          </td>
                          <td>
                            {row.job}
                            {row.paid && <span className={styles.muted}> · 유료</span>}
                          </td>
                          <td>
                            <div className={styles.conds}>
                              {row.conditions.map(({ label, ok }) => (
                                <span
                                  key={label}
                                  className={
                                    ok === true ? styles.ok : ok === false ? styles.bad : styles.warn
                                  }
                                >
                                  {label}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td>
                            {endingEval.give?.key === row.key && <strong className={styles.ok}>지급</strong>}
                            {endingEval.locked?.key === row.key && (
                              <strong className={styles.bad}>잠김</strong>
                            )}
                            {!row.met && row.maybe && <span className={styles.warn}>서버 확인</span>}
                          </td>
                          <td>
                            <button
                              type="button"
                              className={styles.button}
                              onClick={() => previewEndingScreen(row)}
                            >
                              미리보기
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </>
            )}

            {tab === 'girl' && (
              <>
                <div className={styles.row}>
                  <h4 style={{ margin: 0 }}>딸 외형 · 표정 미리보기 (현재 화면 즉시 반영 · DB 미변경)</h4>
                  {actionButton('외형 초기화', () => {
                    resetLook()
                    addLog('딸 외형 미리보기 초기화')
                  })}
                </div>
                <div className={styles.row}>
                  <span className={styles.rowLabel}>나이 신체</span>
                  {AGE_OPTIONS.map((option) => (
                    <button
                      key={String(option.value)}
                      type="button"
                      className={`${styles.button} ${look.age === option.value ? styles.primary : ''}`}
                      onClick={() => {
                        setLook({ age: option.value })
                        addLog(`딸 신체 → ${option.label}`)
                      }}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                <div className={styles.row}>
                  <span className={styles.rowLabel}>표정</span>
                  {FACE_OPTIONS.map((option) => (
                    <button
                      key={String(option.value)}
                      type="button"
                      className={`${styles.button} ${look.face === option.value ? styles.primary : ''}`}
                      onClick={() => {
                        setLook({ face: option.value })
                        addLog(`딸 표정 → ${option.label}`)
                      }}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                <div className={styles.row}>
                  <span className={styles.rowLabel}>의상</span>
                  {WEAR_OPTIONS.map((option) => (
                    <button
                      key={String(option.value)}
                      type="button"
                      className={`${styles.button} ${look.wear === option.value ? styles.primary : ''}`}
                      onClick={() => {
                        setLook({ wear: option.value })
                        addLog(`딸 의상 → ${option.label}`)
                      }}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                <div className={styles.row}>
                  <span className={styles.rowLabel}>머리</span>
                  {HAIR_OPTIONS.map((option) => (
                    <button
                      key={String(option.value)}
                      type="button"
                      className={`${styles.button} ${look.hair === option.value ? styles.primary : ''}`}
                      onClick={() => {
                        setLook({ hair: option.value })
                        addLog(`딸 머리 → ${option.label}`)
                      }}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                <div className={styles.row}>
                  <span className={styles.rowLabel}>가방</span>
                  {BAG_OPTIONS.map((option) => (
                    <button
                      key={String(option.value)}
                      type="button"
                      className={`${styles.button} ${look.bag === option.value ? styles.primary : ''}`}
                      onClick={() => {
                        setLook({ bag: option.value })
                        addLog(`딸 가방 → ${option.label}`)
                      }}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </>
            )}

            {tab === 'screen' && (
              <>
                <h4>화면 바로가기 (현재 경로: {pathname})</h4>
                {screenGroups.map(([groupKey, screens]) => (
                  <div key={groupKey} className={styles.row}>
                    <span className={styles.rowLabel}>
                      {groupKey} · {SCREEN_GROUP_NAMES[groupKey] ?? ''}
                    </span>
                    {screens.map((screen) => (
                      <button
                        key={screen.path}
                        type="button"
                        className={`${styles.button} ${pathname === screen.path ? styles.primary : ''}`}
                        onClick={() => {
                          navigate(screen.path)
                          addLog(`화면 이동 → ${screen.code} ${screen.name}`)
                        }}
                      >
                        {screen.code} {screen.name}
                      </button>
                    ))}
                  </div>
                ))}
              </>
            )}

            {tab === 'test' && (
              <>
                <h4>네트워크 · 오류 시뮬레이션 (디버그 API 제외)</h4>
                <div className={styles.row}>
                  <label className={styles.toggle}>
                    <input
                      type="checkbox"
                      checked={slowNetwork}
                      onChange={(event) => {
                        setSlowNetwork(event.target.checked)
                        addLog(`느린 연결 ${event.target.checked ? '켜짐 (900ms)' : '꺼짐'}`)
                      }}
                    />
                    느린 연결 (900ms 지연 · 로딩 화면 검수)
                  </label>
                </div>
                <div className={styles.row}>
                  <span className={styles.rowLabel}>서버 오류</span>
                  {[
                    { id: 'off', label: '없음 (정상)' },
                    { id: 'screen', label: '화면 열기 실패 (GET 503)' },
                    { id: 'action', label: '보내기 실패 (POST/PUT/DELETE 503)' },
                  ].map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={`${styles.button} ${errorMode === option.id ? styles.primary : ''}`}
                      onClick={() => {
                        setErrorMode(option.id)
                        addLog(`서버 오류 시뮬레이션 → ${option.label}`)
                      }}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                <div className={styles.section}>
                  <h4>데이터 동기화</h4>
                  <div className={styles.row}>
                    {actionButton('서버 상태 즉시 새로고침', refreshServerData)}
                  </div>
                </div>
              </>
            )}

            {tab === 'preset' && (
              <>
                <h4>현재 스탯 슬롯 저장 · 복원 (서버 주입)</h4>
                <div className={styles.row}>
                  {[1, 2, 3].map((slot) => {
                    const saved = snapshots[slot]
                    return (
                      <div key={slot} className={styles.row}>
                        {actionButton(
                          `슬롯 ${slot} 저장`,
                          () => {
                            if (!game?.stats) return
                            saveSnapshot(slot, {
                              savedAt: new Date().toLocaleTimeString(),
                              values: { ...game.stats },
                            })
                            addLog(`스탯 슬롯 ${slot} 저장`)
                          },
                          { disabled: !hasGame },
                        )}
                        {actionButton(
                          saved ? `슬롯 ${slot} 불러오기 (${saved.savedAt})` : `슬롯 ${slot} 비어 있음`,
                          () => saved && injectAll(`슬롯 ${slot}`, saved.values),
                          { disabled: !hasGame || !saved },
                        )}
                      </div>
                    )
                  })}
                </div>

                <div className={styles.section}>
                  <div className={styles.row}>
                    <h4 style={{ margin: 0 }}>변화 기록 ({logs.length})</h4>
                    {actionButton('기록 지우기', clearLogs, { disabled: logs.length === 0 })}
                    {debug.error?.retryable &&
                      actionButton('실패 요청 다시 시도', () => run(debug.variables), { primary: true })}
                  </div>
                  <div className={styles.log} role="log">
                    {logs.length === 0 && '—'}
                    {logs.map(({ id, time, text, bad }) => (
                      <div key={id} className={bad ? styles.bad : undefined}>
                        {time}  {text}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          <footer className={styles.statusbar}>
            <span className={`${styles.statusText} ${latestLog?.bad ? styles.bad : ''}`}>
              {latestLog ? `${latestLog.time}  ${latestLog.text}` : '준비됨 · 변경 사항은 위 방 화면에 바로 반영됩니다.'}
            </span>
            <div className={styles.controls}>
              {debug.error?.retryable && (
                <button
                  type="button"
                  className={styles.toolBtn}
                  onClick={() => run(debug.variables)}
                >
                  다시 시도
                </button>
              )}
              {tab !== 'preset' && logs.length > 0 && (
                <button
                  type="button"
                  className={styles.toolBtn}
                  onClick={() => setTab('preset')}
                >
                  기록 {logs.length}건 보기
                </button>
              )}
            </div>
          </footer>
        </div>
      </div>
    </section>
  )
}
