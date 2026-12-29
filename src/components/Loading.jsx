import loadingIcon from '../assets/icons/IC-113.png'
import styles from './Loading.module.css'

export default function Loading() {
  return (
    <div className={styles.overlay} role="status" aria-label="불러오는 중">
      <img className={styles.icon} src={loadingIcon} alt="" />
    </div>
  )
}
