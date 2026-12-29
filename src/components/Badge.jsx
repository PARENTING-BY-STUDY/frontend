import styles from './Badge.module.css'

export default function Badge({ className = '', ...props }) {
  return <span className={`${styles.badge} ${className}`} {...props} />
}
