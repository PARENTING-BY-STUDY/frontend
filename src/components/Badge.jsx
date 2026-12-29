import styles from './Badge.module.css'

export default function Badge(props) {
  return <span className={styles.badge} {...props} />
}
