import styles from './HintButton.module.css'

export default function HintButton({ count, disabled, onClick }) {
  const bought = count?.purchasedHintsRemaining
  const text = `${count?.freeHintsRemaining ?? 2}/2${bought > 0 ? ` +${bought}` : ''}`
  return (
    <button
      type="button"
      className={`tip ${styles.button}`}
      data-tip="힌트"
      aria-label={`힌트 ${text}`}
      disabled={disabled || !count}
      onClick={onClick}
    >
      {text}
    </button>
  )
}
