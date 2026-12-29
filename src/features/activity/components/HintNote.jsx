import Icon from '../../../components/Icon'
import SourceChip from './SourceChip'
import styles from './HintNote.module.css'

// 문항과 관련된 정리 노트 구간
export default function HintNote({ hint }) {
  return (
    <div className={styles.note} role="status">
      <b>
        <Icon id="IC-30" size="sm" className={styles.icon} /> 정리 노트{hint.title && ` · ${hint.title}`}
      </b>
      <br />
      {hint.excerpt}{' '}
      {hint.sources.map(({ documentId, locator }) => (
        <SourceChip key={`${documentId}-${locator}`} locator={locator} />
      ))}
    </div>
  )
}
