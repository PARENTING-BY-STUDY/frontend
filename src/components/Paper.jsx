import styles from './Paper.module.css'

// 가장자리가 물결치는 종이 한 장(PA-02)
export default function Paper({ className = '', ...props }) {
  return <div className={`${styles.paper} ${className}`} data-bubble-avoid="" {...props} />
}
