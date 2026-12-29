import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import Button from '../../../components/Button'
import Checkbox from '../../../components/Checkbox'
import HouseFront from '../../../components/HouseFront'
import Icon from '../../../components/Icon'
import LinkButton from '../../../components/LinkButton'
import RetryNotice from '../../../components/RetryNotice'
import TextField from '../../../components/TextField'
import SignBoard from '../components/SignBoard'
import { useNicknameSuggestion, useSignup } from '../hooks/useAuth'
import { nicknameError } from '../nickname'
import { isValidPassword } from '../password'
import styles from './SignupPage.module.css'

const LEAVE_MS = 500
const EMAIL_FORM = /.+@.+\..+/
const CONFLICT_FIELDS = { EMAIL_ALREADY_EXISTS: 'email', NICKNAME_ALREADY_EXISTS: 'nickname' }
const TERMS = [
  { name: 'termsAgreed', label: '이용약관 (필수)' },
  { name: 'privacyAgreed', label: '개인정보 수집·이용 (필수)' },
]

// 칸 순서대로 { 칸 이름: 문구 }. 문제가 없으면 빈 객체
function checkForm({ email, nickname, password, passwordAgain, termsAgreed, privacyAgreed }) {
  const problems = {}
  if (!EMAIL_FORM.test(email.trim())) problems.email = '이메일 형식'
  const nicknameProblem = nicknameError(nickname)
  if (nicknameProblem) problems.nickname = nicknameProblem
  if (!isValidPassword(password)) problems.password = '비밀번호 8~20자 · 대·소문자, 숫자, 특수문자'
  if (!passwordAgain || password !== passwordAgain) problems.passwordAgain = '비밀번호 불일치'
  if (Object.keys(problems).length === 0 && !(termsAgreed && privacyAgreed)) {
    problems.terms = '필수 동의'
  }
  return problems
}

// 서버가 거절한 칸과 문구
function problemsOf(error) {
  if (error.fieldErrors.length > 0) {
    return Object.fromEntries(error.fieldErrors.map(({ field, reason }) => [field, reason]))
  }
  return { [CONFLICT_FIELDS[error.businessCode] ?? 'form']: error.message }
}

export default function SignupPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    email: '',
    nickname: '',
    password: '',
    passwordAgain: '',
    termsAgreed: false,
    privacyAgreed: false,
  })
  const [problems, setProblems] = useState({})
  const [leaving, setLeaving] = useState(false)
  const leaveTimer = useRef(null)
  const signup = useSignup()
  const suggestion = useNicknameSuggestion()
  const allAgreed = form.termsAgreed && form.privacyAgreed

  useEffect(() => () => clearTimeout(leaveTimer.current), [])

  const change = (patch) => setForm((current) => ({ ...current, ...patch }))
  const bind = (name) => ({
    value: form[name],
    invalid: Boolean(problems[name]),
    onChange: (event) => change({ [name]: event.target.value }),
  })

  const fillRandom = () =>
    suggestion.mutate(undefined, {
      onSuccess: ({ suggestions }) => {
        change({ nickname: suggestions[0] })
        setProblems((current) => ({ ...current, nickname: undefined }))
      },
    })

  const submit = () => {
    if (signup.isPending || leaving) return
    const found = checkForm(form)
    setProblems(found)
    if (Object.keys(found).length > 0) {
      signup.reset()
      return
    }
    const { email, nickname, password, termsAgreed, privacyAgreed } = form
    signup.mutate(
      { email: email.trim(), nickname: nickname.trim(), password, termsAgreed, privacyAgreed },
      {
        // 팻말이 옆으로 치워진 뒤 타이틀로 넘어간다.
        onSuccess: () => {
          setLeaving(true)
          leaveTimer.current = setTimeout(
            () => navigate('/title', { state: { seamless: true } }),
            LEAVE_MS,
          )
        },
        onError: (error) => {
          if (!error.retryable) setProblems(problemsOf(error))
        },
      },
    )
  }

  return (
    <>
      <HouseFront />
      <SignBoard
        title="회원가입"
        dense
        leaving={leaving}
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <TextField
          tone="sign"
          label="이메일"
          icon="IC-65"
          type="email"
          placeholder="example@mail.com"
          autoComplete="email"
          {...bind('email')}
        />
        <TextField
          tone="sign"
          label="닉네임 (아빠 이름)"
          icon="IC-67"
          autoComplete="nickname"
          maxLength={20}
          {...bind('nickname')}
        >
          <LinkButton className={styles.random} onClick={fillRandom}>
            랜덤
          </LinkButton>
        </TextField>
        <TextField
          tone="sign"
          label="비밀번호 (대·소문자, 숫자, 특수문자 8~20자)"
          icon="IC-66"
          type="password"
          placeholder="비밀번호"
          autoComplete="new-password"
          {...bind('password')}
        />
        <TextField
          tone="sign"
          label="비밀번호 확인"
          icon="IC-66"
          type="password"
          placeholder="한 번 더"
          autoComplete="new-password"
          {...bind('passwordAgain')}
        />
        <Checkbox
          className={`${styles.check} ${styles.all}`}
          label="전체 동의"
          checked={allAgreed}
          onChange={({ target }) =>
            change({ termsAgreed: target.checked, privacyAgreed: target.checked })
          }
        />
        {TERMS.map(({ name, label }) => (
          <Checkbox
            key={name}
            className={styles.check}
            label={label}
            checked={form[name]}
            onChange={({ target }) => change({ [name]: target.checked })}
          />
        ))}
        <div className={styles.message} role="alert">
          {Object.values(problems).find(Boolean)}
          {signup.error?.retryable && (
            <RetryNotice linkClassName={styles.link} onRetry={submit} />
          )}
        </div>
        <div className={styles.actions}>
          <LinkButton className={styles.link} onClick={() => navigate('/login')}>
            돌아가기
          </LinkButton>
          <Button type="submit" primary>
            <Icon id="IC-68" size="sm" />
            가입하기
          </Button>
        </div>
      </SignBoard>
    </>
  )
}
