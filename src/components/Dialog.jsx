import { useEffect, useId, useRef } from 'react'
import Button from './Button'
import Paper from './Paper'
import styles from './Dialog.module.css'

const FOCUSABLE = 'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href]'

// actions: [{ label, onClick, primary }]
// warning은 결제·삭제처럼 되돌릴 수 없는 일에만 한 줄로 쓴다.
export default function Dialog({ title, warning, children, actions, onClose }) {
  const titleId = useId()
  const warningId = useId()
  const cardRef = useRef(null)

  useEffect(() => {
    const previous = document.activeElement
    cardRef.current.querySelector(FOCUSABLE)?.focus()
    return () => previous?.focus?.()
  }, [])

  const handleKeyDown = (event) => {
    if (event.key === 'Escape' && onClose) {
      event.stopPropagation()
      onClose()
      return
    }
    if (event.key !== 'Tab') return

    const items = [...cardRef.current.querySelectorAll(FOCUSABLE)]
    if (items.length === 0) return
    const edge = event.shiftKey ? items[0] : items.at(-1)
    if (document.activeElement === edge) {
      event.preventDefault()
      const next = event.shiftKey ? items.at(-1) : items[0]
      next.focus()
    }
  }

  return (
    <div className={styles.overlay} onKeyDown={handleKeyDown}>
      <Paper
        ref={cardRef}
        className={styles.card}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={warning ? warningId : undefined}
      >
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        {children && <div className={styles.body}>{children}</div>}
        {warning && (
          <p id={warningId} className={styles.warning}>
            {warning}
          </p>
        )}
        <div className={styles.actions}>
          {actions.map(({ label, onClick, primary }) => (
            <Button key={label} primary={primary} onClick={onClick}>
              {label}
            </Button>
          ))}
        </div>
      </Paper>
    </div>
  )
}
