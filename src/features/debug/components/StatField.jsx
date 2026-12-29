import { useState } from 'react'
import styles from './StatField.module.css'

// 막대나 숫자를 바꾸고 손을 떼면 한 번만 보낸다. 서버 값이 바뀌면 key로 새로 그린다.
export default function StatField({ name, max, value, onCommit }) {
  const [draft, setDraft] = useState(String(value))
  const [sent, setSent] = useState(String(value))

  const commit = () => {
    if (draft === '' || draft === sent) return
    setSent(draft)
    onCommit(Number(draft))
  }
  const inputProps = {
    min: 0,
    max,
    value: draft,
    onChange: (event) => setDraft(event.target.value),
    onBlur: commit,
  }

  return (
    <label className={styles.field}>
      {name}
      <input type="range" {...inputProps} onPointerUp={commit} onKeyUp={commit} />
      <input
        type="number"
        aria-label={name}
        {...inputProps}
        onKeyDown={(event) => {
          if (event.key === 'Enter') commit()
        }}
      />
    </label>
  )
}
