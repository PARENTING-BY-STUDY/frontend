import styles from './Checkbox.module.css'

export default function Checkbox({ label, className = '', ...inputProps }) {
  return (
    <label className={`${styles.check} ${className}`}>
      <input type="checkbox" {...inputProps} />
      {label}
    </label>
  )
}
