import { useEffect, useRef } from 'react'
import { locatorText } from '../../../utils/locator'
import styles from './ChatLog.module.css'

// 같은 자료의 같은 위치는 한 번만 보인다.
const placesOf = (sources = []) => [
  ...new Map(sources.map((source) => [`${source.documentId}|${source.locator}`, source])).values(),
]

export default function ChatLog({ name, messages, typing, canResend, onResend }) {
  const logRef = useRef(null)
  useEffect(() => {
    logRef.current.scrollTop = logRef.current.scrollHeight
  }, [messages, typing])

  return (
    <div ref={logRef} className={styles.log} role="log" tabIndex={0} aria-label="대화">
      {messages.map((message) => {
        if (message.from === 'daughter') {
          const places = placesOf(message.sources)
          return (
            <div key={message.id} className={`${styles.daughter} ${message.old ? styles.old : ''}`}>
              <span className={styles.name}>{name}</span>
              {message.text}
              {places.length > 0 && (
                <span className={styles.sources}>
                  {places.map(({ locatorId, locator }) => (
                    <span key={locatorId}>원문 {locatorText(locator)}</span>
                  ))}
                </span>
              )}
            </div>
          )
        }
        const failed = message.status === 'failed' || message.status === 'rejected'
        return (
          <div
            key={message.id}
            className={`${styles.father} ${message.old ? styles.old : ''} ${failed ? styles.failed : ''}`}
          >
            {message.text}
            {canResend(message) && (
              <button
                type="button"
                className={`tip ${styles.resend}`}
                data-tip="다시 보내기"
                aria-label="다시 보내기"
                onClick={() => onResend(message)}
              >
                ↻
              </button>
            )}
            {message.reason && <span className={styles.reason}>{message.reason}</span>}
          </div>
        )
      })}
      {typing && <div className={`${styles.daughter} ${styles.typing}`}>…</div>}
    </div>
  )
}
