import Icon from './Icon'
import styles from './Knob.module.css'

// 오른쪽 위 동그란 나무 버튼. tip은 마우스를 올리면 보이는 이름
export default function Knob({ icon, tip, muted = false, ...props }) {
  return (
    <button
      type="button"
      className={`tip ${styles.knob} ${muted ? styles.muted : ''}`}
      data-tip={tip}
      data-bubble-avoid="6"
      {...props}
    >
      <Icon id={icon} className={styles.icon} />
    </button>
  )
}
