import { useId } from 'react'
import Icon from './Icon'
import styles from './TextField.module.css'

// tone: 'paper'(종이 위 밑줄 칸) | 'sign'(나무 팻말 위 상자 칸)
// children: 입력칸 오른쪽에 붙는 버튼
export default function TextField({
  label,
  icon,
  invalid = false,
  tone = 'paper',
  className = '',
  children,
  ...inputProps
}) {
  const id = useId()
  return (
    <div className={`${styles[tone]} ${className}`}>
      {label && (
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
      )}
      <div className={invalid ? `${styles.field} ${styles.invalid}` : styles.field}>
        {icon && <Icon id={icon} size="sm" />}
        <input id={id} aria-invalid={invalid} {...inputProps} />
        {children}
      </div>
    </div>
  )
}
