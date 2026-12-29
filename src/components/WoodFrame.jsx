import styles from './WoodFrame.module.css'

// 금테를 두른 나무 틀
export default function WoodFrame({ className = '', ...props }) {
  return <div className={`${styles.frame} ${className}`} data-bubble-avoid="" {...props} />
}
