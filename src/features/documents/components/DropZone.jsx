import { useRef, useState } from 'react'
import Button from '../../../components/Button'
import Icon from '../../../components/Icon'
import styles from './DropZone.module.css'
import SubscribeBadge from './SubscribeBadge'

const ACCEPT = '.pdf,.txt,.doc,.docx,.hwp,.hwpx,.md'

// 파일을 끌어오거나 고르는 칸. locked면 보관 칸이 다 찬 상태
export default function DropZone({ locked, onFile, onSubscribe }) {
  const [over, setOver] = useState(false)
  const inputRef = useRef(null)

  const hover = (event) => {
    event.preventDefault()
    if (!locked) setOver(true)
  }

  const drop = (event) => {
    event.preventDefault()
    setOver(false)
    const file = event.dataTransfer.files[0]
    if (file && !locked) onFile(file)
  }

  const pick = (event) => {
    const file = event.target.files[0]
    event.target.value = ''
    if (file) onFile(file)
  }

  return (
    <div
      className={[styles.drop, over && styles.over, locked && styles.locked].filter(Boolean).join(' ')}
      onDragEnter={hover}
      onDragOver={hover}
      onDragLeave={() => setOver(false)}
      onDrop={drop}
    >
      <Icon id="IC-75" size="lg" />
      <b>자료 끌어오기</b>
      <Button disabled={locked} onClick={() => inputRef.current.click()}>
        파일 고르기
      </Button>
      {locked && (
        <div className={styles.lock}>
          <Icon id="IC-69" className={styles.lockIcon} />
          {onSubscribe && <SubscribeBadge onClick={onSubscribe}>구독</SubscribeBadge>}
        </div>
      )}
      <input ref={inputRef} type="file" accept={ACCEPT} aria-label="자료 파일" hidden onChange={pick} />
    </div>
  )
}
