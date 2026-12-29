import styles from './LinkButton.module.css'

// 밑줄 글자 버튼
export default function LinkButton({ type = 'button', className = '', ...props }) {
  return <button type={type} className={`${styles.link} ${className}`} {...props} />
}
