import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import Button from '../../../components/Button'
import Daughter from '../../../components/Daughter'
import Icon from '../../../components/Icon'
import Paper from '../../../components/Paper'
import RetryNotice from '../../../components/RetryNotice'
import SpeechBubble from '../../../components/SpeechBubble'
import BirthdayPicker from '../components/BirthdayPicker'
import { useCreateDaughter } from '../hooks/useCreateDaughter'
import { pace } from '../../../store/paceStore'
import styles from './DaughterCreatePage.module.css'

const START_AGE = 12
const CERT_MS = 600
const FOCUS_MS = 700
const HELLO_MS = 1100
const LEAVE_MS = 3000

// 빈 방에 출생 증서가 나타나고, 서명하면 딸이 방에 나타난다.
export default function DaughterCreatePage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [birthday, setBirthday] = useState({ month: 3, day: 14 })
  const [nameInvalid, setNameInvalid] = useState(false)
  // 'empty' 빈 방 | 'open' 증서 | 'born' 딸이 나타남
  const [step, setStep] = useState('empty')
  const [hello, setHello] = useState('')
  const nameRef = useRef(null)
  const figureRef = useRef(null)
  const creation = useCreateDaughter()
  const daughter = creation.data?.daughter

  useEffect(() => {
    const timers = [
      setTimeout(() => setStep('open'), pace(CERT_MS)),
      setTimeout(() => nameRef.current?.focus(), pace(CERT_MS + FOCUS_MS)),
    ]
    return () => timers.forEach(clearTimeout)
  }, [])

  useEffect(() => {
    if (!daughter) return undefined
    const timers = [
      setTimeout(() => setHello(`아빠! 나 ${daughter.name}이야. 잘 부탁해.`), pace(HELLO_MS)),
      setTimeout(() => navigate('/documents', { replace: true }), pace(LEAVE_MS)),
    ]
    return () => timers.forEach(clearTimeout)
  }, [daughter, navigate])

  const sign = () => {
    if (creation.isPending || daughter) return
    if (!name) {
      setNameInvalid(true)
      return
    }
    setNameInvalid(false)
    creation.mutate(
      { name, birthMonth: birthday.month, birthDay: birthday.day },
      {
        onSuccess: () => setStep('born'),
        onError: (error) => {
          if (error.businessCode === 'NEW_DAUGHTER_SUBSCRIPTION_REQUIRED') {
            navigate('/settings?tab=sub', { replace: true })
          } else if (error.fieldErrors.some(({ field }) => field === 'name')) {
            setNameInvalid(true)
          }
        },
      },
    )
  }

  return (
    <div className={styles.screen} data-step={step}>
      <div className={styles.shade} />
      <Daughter
        ref={figureRef}
        x={1500}
        age={daughter?.age ?? START_AGE}
        className={styles.figure}
      />
      <Paper className={styles.certificate} inert={step !== 'open'}>
        <form
          noValidate
          aria-label="딸 맞이하기"
          onSubmit={(event) => {
            event.preventDefault()
            sign()
          }}
        >
          <label className={nameInvalid ? `${styles.name} ${styles.invalid}` : styles.name}>
            이름
            <input
              ref={nameRef}
              placeholder="딸의 이름"
              aria-label="딸의 이름"
              aria-invalid={nameInvalid}
              autoComplete="off"
              maxLength={8}
              value={name}
              onChange={(event) => setName(event.target.value.replace(/\s/g, ''))}
            />
          </label>
          <BirthdayPicker month={birthday.month} day={birthday.day} onChange={setBirthday} />
          <div className={styles.sign}>
            <div className={styles.birthday}>
              <Icon id="IC-73" size="sm" />
              <b>
                {birthday.month}월 {birthday.day}일
              </b>
            </div>
            <span className={styles.problem} role="alert">
              {creation.error?.retryable && <RetryNotice onRetry={sign} />}
              {creation.error && !creation.error.retryable && creation.error.message}
            </span>
            <Button type="submit" primary disabled={!name}>
              <Icon id="IC-68" size="sm" />
              서명
            </Button>
          </div>
        </form>
      </Paper>
      {hello && <SpeechBubble text={hello} figureRef={figureRef} />}
    </div>
  )
}
