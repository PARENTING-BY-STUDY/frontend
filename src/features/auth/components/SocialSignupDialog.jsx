import { useCallback, useEffect, useState } from 'react'
import Checkbox from '../../../components/Checkbox'
import Dialog from '../../../components/Dialog'
import LinkButton from '../../../components/LinkButton'
import RetryNotice from '../../../components/RetryNotice'
import TextField from '../../../components/TextField'
import { useCompleteSocialSignup, useNicknameSuggestion } from '../hooks/useAuth'
import { nicknameError } from '../nickname'
import styles from './SocialSignupDialog.module.css'

const TERMS = [
  { name: 'termsAgreed', label: '이용약관 (필수)' },
  { name: 'privacyAgreed', label: '개인정보 수집·이용 (필수)' },
]

// 간편 로그인 첫 가입: 닉네임과 필수 동의를 받아 가입을 마친다.
export default function SocialSignupDialog({ signupToken, onDone }) {
  const [nickname, setNickname] = useState('')
  const [agreed, setAgreed] = useState({ termsAgreed: false, privacyAgreed: false })
  const [problem, setProblem] = useState({ field: null, message: '' })
  const signup = useCompleteSocialSignup()
  const { mutate: suggest } = useNicknameSuggestion()
  const allAgreed = agreed.termsAgreed && agreed.privacyAgreed

  const fillRandom = useCallback(
    () => suggest(undefined, { onSuccess: ({ suggestions }) => setNickname(suggestions[0]) }),
    [suggest],
  )

  useEffect(() => {
    fillRandom()
  }, [fillRandom])

  const submit = () => {
    if (signup.isPending) return
    const invalid = nicknameError(nickname)
    if (invalid) {
      setProblem({ field: 'nickname', message: invalid })
      return
    }
    if (!allAgreed) {
      setProblem({ field: 'terms', message: '필수 동의' })
      return
    }
    setProblem({ field: null, message: '' })
    signup.mutate(
      { signupToken, nickname: nickname.trim(), ...agreed },
      {
        onSuccess: onDone,
        onError: (error) => {
          if (!error.retryable) setProblem({ field: 'nickname', message: error.message })
        },
      },
    )
  }

  return (
    <Dialog title="닉네임" actions={[{ label: '확인', primary: true, onClick: submit }]}>
      <TextField
        className={styles.nickname}
        aria-label="닉네임"
        maxLength={20}
        value={nickname}
        invalid={problem.field === 'nickname'}
        onChange={(event) => setNickname(event.target.value)}
      >
        <LinkButton onClick={fillRandom}>랜덤</LinkButton>
      </TextField>
      <Checkbox
        className={styles.all}
        label="전체 동의"
        checked={allAgreed}
        onChange={({ target }) =>
          setAgreed({ termsAgreed: target.checked, privacyAgreed: target.checked })
        }
      />
      {TERMS.map(({ name, label }) => (
        <Checkbox
          key={name}
          label={label}
          checked={agreed[name]}
          onChange={({ target }) => setAgreed({ ...agreed, [name]: target.checked })}
        />
      ))}
      {problem.message && (
        <div className={styles.message} role="alert">
          {problem.message}
        </div>
      )}
      {signup.error?.retryable && <RetryNotice onRetry={submit} />}
    </Dialog>
  )
}
