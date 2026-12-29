import Icon from '../../../components/Icon'
import styles from './SubjectBookmarks.module.css'

const label = ({ state, no, total }) => {
  if (state === 'locked') return '잠김'
  if (state === 'waiting') return '대기'
  if (state !== 'processing') return `${no}/${total}`
  return (
    <>
      <Icon id="IC-113" size="sm" className={styles.spin} />
      처리 중
    </>
  )
}

// 달력 책 뒤에 꽂힌 과목 책갈피. title은 이름표에 쓰는 지금 소주제 제목
export default function SubjectBookmarks({ subjects, selectedId, titleOf, onSelect, onAdd }) {
  return (
    <div className={styles.bar} data-bubble-avoid="">
      {subjects.map((subject) => (
        <button
          key={subject.id}
          type="button"
          className={`tip ${styles.bookmark} ${subject.state === 'locked' ? styles.locked : ''}`}
          data-tip={`${subject.name} · ${subject.no}. ${titleOf(subject)}`}
          aria-pressed={subject.id === selectedId}
          style={{ backgroundImage: `url(${subject.bookmark})` }}
          onClick={() => onSelect(subject)}
        >
          {subject.state === 'locked' && <Icon id="IC-69" size="sm" className={styles.lock} />}
          {subject.name}
          <small>{label(subject)}</small>
        </button>
      ))}
      <button
        type="button"
        className={`tip ${styles.bookmark} ${styles.add}`}
        data-tip="과목 추가"
        aria-label="과목 추가"
        onClick={onAdd}
      >
        +
      </button>
    </div>
  )
}
