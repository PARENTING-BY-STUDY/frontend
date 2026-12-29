import styles from './HintButton.module.css'

// 힌트는 고도화 기능이라 자리만 두고 동작은 넣지 않는다.
export default function HintButton() {
  return (
    <button
      type="button"
      className={`tip ${styles.button}`}
      data-tip="힌트"
      aria-label="힌트 2/2"
      aria-disabled="true"
    >
      2/2
    </button>
  )
}
