import Icon from '../../../components/Icon'
import LinkButton from '../../../components/LinkButton'
import styles from './FileRow.module.css'

// 자료 한 줄. onSelect가 없으면 고를 수 없는 자료다.
// tone: 'bad'면 거절된 파일(빨간 줄)
export default function FileRow({
  icon,
  spinning = false,
  title,
  detail,
  state,
  failed = false,
  tone,
  selected = false,
  onSelect,
  children,
}) {
  const body = (
    <>
      <Icon id={icon} className={spinning ? styles.spin : ''} />
      <span className={styles.text}>
        <b>{title}</b>
        <small>
          {detail}
          {detail && state && ' · '}
          {state && <span className={failed ? styles.failed : styles.state}>{state}</span>}
        </small>
      </span>
    </>
  )

  if (tone === 'bad') {
    return (
      <div className={`${styles.file} ${styles.bad}`} role="alert">
        {body}
        {children}
      </div>
    )
  }
  return (
    <div className={styles.row}>
      <button
        type="button"
        className={styles.file}
        disabled={!onSelect}
        aria-pressed={onSelect ? selected : undefined}
        onClick={onSelect}
      >
        {body}
      </button>
      {children}
    </div>
  )
}

export function RowButton(props) {
  return <LinkButton className={styles.link} {...props} />
}
