import styles from './Icon.module.css'

const ICONS = import.meta.glob('../assets/icons/*.png', { eager: true, import: 'default' })

// id: 'IC-65' 같은 그림 번호. 그림이 아직 없으면 시안처럼 번호가 적힌 빗금 칸을 보여 준다.
// size: 'sm' | 'md' | 'lg'
export default function Icon({ id, size = 'md', className = '' }) {
  const src = ICONS[`../assets/icons/${id}.png`]
  const names = [styles.icon, styles[size], src ? '' : styles.missing, className]
  return (
    <span className={names.filter(Boolean).join(' ')} aria-hidden="true">
      {src ? <img src={src} alt="" /> : id.replace('IC-', '')}
    </span>
  )
}
