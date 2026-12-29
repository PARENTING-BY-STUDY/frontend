import styles from './Button.module.css'

export default function Button({ primary = false, type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={primary ? `${styles.button} ${styles.primary}` : styles.button}
      {...props}
    />
  )
}
