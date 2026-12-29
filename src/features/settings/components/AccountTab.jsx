import { useState } from 'react'
import { useNavigate } from 'react-router'
import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import Checkbox from '../../../components/Checkbox'
import Dialog from '../../../components/Dialog'
import LinkButton from '../../../components/LinkButton'
import RetryNotice from '../../../components/RetryNotice'
import { useLogout, useResetDaughter, useSetSubtopicAdvance } from '../hooks/useSettings'
import styles from './AccountTab.module.css'

const weekdayOf = (date) =>
  new Intl.DateTimeFormat('ko-KR', { weekday: 'long', timeZone: 'Asia/Seoul' }).format(
    new Date(date),
  )

// game이 없으면(딸이 없는 회원) 딸 칸을 숨긴다.
export default function AccountTab({ member, entry, game, nextResetAt, onSubscriptionRequired }) {
  const navigate = useNavigate()
  const [asking, setAsking] = useState(null) // 'reset' | 'logout'
  const advance = useSetSubtopicAdvance()
  const reset = useResetDaughter()
  const logout = useLogout()
  const mode = advance.isPending ? advance.variables.mode : game?.subtopicAdvanceMode

  const askReset = () => {
    // 엔딩을 본 무료 회원은 구독해야 새 딸을 키울 수 있다.
    if (entry.endingSeen && !entry.subscribed) onSubscriptionRequired()
    else setAsking('reset')
  }

  const sendReset = (request) => {
    if (reset.isPending) return
    reset.mutate(request, {
      onSuccess: () => navigate('/title'),
      onError: ({ businessCode, retryable }) => {
        if (retryable) return
        setAsking(null)
        if (businessCode === 'NEW_DAUGHTER_SUBSCRIPTION_REQUIRED') onSubscriptionRequired()
      },
    })
  }

  const closeReset = () => {
    setAsking(null)
    reset.reset()
  }

  const leave = () => {
    if (logout.isPending) return
    logout.mutate(undefined, { onSettled: () => navigate('/login', { replace: true }) })
  }

  return (
    <>
      <div className={styles.heading}>계정</div>
      <dl className={styles.rows}>
        <div>
          <dt>닉네임</dt>
          <dd>{member.nickname || '미설정'}</dd>
        </div>
        <div>
          <dt>이메일</dt>
          <dd>{member.email}</dd>
        </div>
        <div>
          <dt>등급</dt>
          <dd>{entry.subscribed ? '구독' : '무료'}</dd>
        </div>
      </dl>
      <div className={styles.section}>연결된 계정</div>
      <div className={styles.linked}>
        {member.linkedProviders.map((name) => (
          <div key={name}>{name}</div>
        ))}
      </div>
      {game && (
        <>
          <div className={styles.section}>딸</div>
          <div className={styles.daughter}>
            <b>{game.daughter.name}</b>
            <Button disabled={Boolean(nextResetAt)} onClick={askReset}>
              딸 초기화
            </Button>
            {nextResetAt && <small>{weekdayOf(nextResetAt)} 자정에 다시 가능</small>}
          </div>
          <div className={styles.auto}>
            <Checkbox
              className={styles.check}
              label="소주제 자동 넘김"
              checked={mode === 'AUTO'}
              disabled={advance.isPending}
              onChange={(event) =>
                advance.mutate({
                  gameId: game.gameId,
                  mode: event.target.checked ? 'AUTO' : 'SELF',
                })
              }
            />
            {advance.error && <RetryNotice onRetry={() => advance.mutate(advance.variables)} />}
          </div>
        </>
      )}
      <div className={styles.leave}>
        <Button onClick={() => setAsking('logout')}>로그아웃</Button>
        {/* 고도화 기능이라 자리만 두고 동작은 넣지 않는다. */}
        <LinkButton aria-disabled="true">
          탈퇴 <Badge>고도화</Badge>
        </LinkButton>
      </div>
      {asking === 'reset' && (
        <Dialog
          title="딸 초기화"
          warning={`${game.daughter.name}와 육성 기록이 지워지며 되돌릴 수 없습니다.`}
          onClose={closeReset}
          actions={[
            {
              label: '초기화',
              primary: true,
              onClick: () => sendReset({ gameId: game.gameId, key: crypto.randomUUID() }),
            },
            { label: '취소', onClick: closeReset },
          ]}
        >
          {reset.error?.retryable && <RetryNotice onRetry={() => sendReset(reset.variables)} />}
        </Dialog>
      )}
      {asking === 'logout' && (
        <Dialog
          title="로그아웃"
          onClose={() => setAsking(null)}
          actions={[
            { label: '로그아웃', primary: true, onClick: leave },
            { label: '취소', onClick: () => setAsking(null) },
          ]}
        />
      )}
    </>
  )
}
