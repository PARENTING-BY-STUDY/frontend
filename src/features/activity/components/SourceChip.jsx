import { locatorText } from '../../../utils/locator'
import styles from './SourceChip.module.css'

// 원문 쪽수 표시. 위치가 응답에 없으면 보이지 않는다.
export default function SourceChip({ locator }) {
  if (!locator) return null
  return <span className={styles.chip}>원문 {locatorText(locator)}</span>
}
