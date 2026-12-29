import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import Badge from '../../../components/Badge'
import Dialog from '../../../components/Dialog'
import LinkButton from '../../../components/LinkButton'
import RetryNotice from '../../../components/RetryNotice'
import TextField from '../../../components/TextField'
import { useAuthStore } from '../../../store/authStore'
import HouseFront from '../../../components/HouseFront'
import SignBoard from '../components/SignBoard'
import SocialSignupDialog from '../components/SocialSignupDialog'
import { useLogin, useSocialLogin } from '../hooks/useAuth'
import styles from './LoginPage.module.css'

const LEAVE_MS = 500

const PROVIDERS = [
  { id: 'KAKAO', name: '카카오', mark: '카카오' },
  { id: 'NAVER', name: '네이버', mark: '네이버' },
  { id: 'GOOGLE', name: '구글', mark: 'G' },
]

// 세션이 끊겨 로그인 화면으로 온 이유
const ENDED_NOTICES = {
  SESSION_REPLACED: {
    title: '로그아웃',
    warning: '다른 기기에서 로그인되어 로그아웃되었습니다.',
  },
  AUTH_TOKEN_EXPIRED: {
    title: '로그인 만료',
    warning: '24시간 동안 활동이 없어 로그아웃되었습니다.',
  },
}

export default function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [empty, setEmpty] = useState({ email: false, password: false })
  const [signupToken, setSignupToken] = useState(null)
  const [leaving, setLeaving] = useState(false)
  const leaveTimer = useRef(null)
  const login = useLogin()
  const social = useSocialLogin()
  const endedBy = useAuthStore((state) => state.endedBy)
  const clearEndedBy = useAuthStore((state) => state.clearEndedBy)
  const notice = ENDED_NOTICES[endedBy]
  const hasEmpty = empty.email || empty.password

  useEffect(() => () => clearTimeout(leaveTimer.current), [])

  // 팻말이 옆으로 치워진 뒤 타이틀로 넘어간다.
  const walkIn = () => {
    setSignupToken(null)
    setLeaving(true)
    leaveTimer.current = setTimeout(() => navigate('/title', { state: { seamless: true } }), LEAVE_MS)
  }

  const submitLogin = () => {
    if (login.isPending || leaving) return
    const nextEmpty = { email: !email.trim(), password: !password.trim() }
    setEmpty(nextEmpty)
    if (nextEmpty.email || nextEmpty.password) {
      login.reset()
      return
    }
    login.mutate({ email: email.trim(), password }, { onSuccess: walkIn })
  }

  const startSocial = (provider) => {
    if (social.isPending || leaving) return
    social.mutate(provider, {
      onSuccess: (result) => {
        if (result.newMember) setSignupToken(result.signupToken)
        else walkIn()
      },
    })
  }

  return (
    <>
      <HouseFront />
      <SignBoard
        title="로그인"
        leaving={leaving}
        onSubmit={(event) => {
          event.preventDefault()
          submitLogin()
        }}
      >
        <TextField
          tone="sign"
          label="이메일"
          icon="IC-65"
          type="email"
          placeholder="example@mail.com"
          autoComplete="email"
          value={email}
          invalid={empty.email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <TextField
          tone="sign"
          label="비밀번호"
          icon="IC-66"
          type="password"
          placeholder="비밀번호"
          autoComplete="current-password"
          value={password}
          invalid={empty.password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <div className={styles.message} role="alert">
          {hasEmpty && '이메일 · 비밀번호 확인'}
          {login.error?.retryable && (
            <RetryNotice linkClassName={styles.link} onRetry={submitLogin} />
          )}
          {login.error && !login.error.retryable && (
            <span className={styles.strong}>{login.error.message}</span>
          )}
        </div>
        <button type="submit" className={styles.enter}>
          입장
        </button>
        <div className={styles.links}>
          <LinkButton className={styles.link} onClick={() => navigate('/signup')}>
            회원가입
          </LinkButton>
          {/* 고도화 기능이라 자리만 두고 동작은 넣지 않는다. */}
          <LinkButton className={styles.link} aria-disabled="true">
            비밀번호 찾기 <Badge>고도화</Badge>
          </LinkButton>
        </div>
        <div className={styles.social}>
          {PROVIDERS.map(({ id, name, mark }) => (
            <button
              key={id}
              type="button"
              className={styles.provider}
              aria-label={`${name}로 로그인`}
              onClick={() => startSocial(id)}
            >
              {mark}
            </button>
          ))}
        </div>
      </SignBoard>
      {signupToken && <SocialSignupDialog signupToken={signupToken} onDone={walkIn} />}
      {notice && (
        <Dialog
          title={notice.title}
          warning={notice.warning}
          actions={[{ label: '확인', primary: true, onClick: clearEndedBy }]}
        />
      )}
    </>
  )
}
