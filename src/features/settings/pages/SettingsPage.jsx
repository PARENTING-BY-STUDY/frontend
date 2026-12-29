import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import ConnectionDialog from '../../../components/ConnectionDialog'
import Icon from '../../../components/Icon'
import Loading from '../../../components/Loading'
import WoodFrame from '../../../components/WoodFrame'
import { useEntry, useGame } from '../../../hooks/useGame'
import AccountTab from '../components/AccountTab'
import SubscriptionTab from '../components/SubscriptionTab'
import { useMember, useResetStatus } from '../hooks/useSettings'
import styles from './SettingsPage.module.css'

// 랭킹은 고도화 기능이라 자리만 둔다.
const TABS = [
  { id: 'account', name: '계정', icon: 'IC-67' },
  { id: 'sub', name: '구독', icon: 'IC-57' },
  { id: 'rank', name: '랭킹', icon: 'IC-115', locked: true },
]

export default function SettingsPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const entry = useEntry()
  const { game, isLoading, error, refetch } = useGame()
  const member = useMember()
  const resetStatus = useResetStatus()
  const tab = params.get('tab') === 'sub' ? 'sub' : 'account'

  const openTab = (id) => setParams(id === 'account' ? {} : { tab: id }, { replace: true })

  // 바깥을 누르거나 Esc를 누르면 메인으로 돌아간다. 대화상자의 Esc는 대화상자가 막는다.
  useEffect(() => {
    const close = (event) => {
      if (event.key === 'Escape') navigate('/main')
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [navigate])

  const failed = (error && !game) || member.error || resetStatus.error
  if (failed) {
    return (
      <ConnectionDialog
        onRetry={() => {
          if (error) refetch()
          if (member.error) member.refetch()
          if (resetStatus.error) resetStatus.refetch()
        }}
      />
    )
  }
  if (isLoading || !entry.data || !member.data || !resetStatus.data) return <Loading />

  return (
    <>
      <div className={styles.outside} onClick={() => navigate('/main')} />
      <WoodFrame className={styles.frame}>
        <div className={styles.tabs} role="tablist">
          {TABS.map(({ id, name, icon, locked }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={id === tab}
              aria-disabled={locked}
              onClick={locked ? undefined : () => openTab(id)}
            >
              <Icon id={icon} size="sm" />
              {name}
            </button>
          ))}
        </div>
        <div className={styles.body} role="tabpanel">
          {tab === 'account' ? (
            <AccountTab
              member={member.data}
              entry={entry.data}
              game={game}
              nextResetAt={resetStatus.data.nextAvailableAt}
              onSubscriptionRequired={() => openTab('sub')}
            />
          ) : (
            <SubscriptionTab subscribed={entry.data.subscribed} />
          )}
        </div>
      </WoodFrame>
    </>
  )
}
