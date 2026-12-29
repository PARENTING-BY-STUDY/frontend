import Badge from '../../../components/Badge'
import Icon from '../../../components/Icon'
import styles from './PresetShelf.module.css'

const BOOKS = [
  { title: '기초 화학', color: 'var(--leather)' },
  { title: '한국사', color: 'var(--book-blue, #3d4f6e)' },
  { title: '영어 단어', color: 'var(--book-green, #3f5e45)' },
]

// 고정 주제 책장. 고도화 기능이라 보이기만 한다.
export default function PresetShelf() {
  return (
    <>
      <h2 className={styles.title}>
        <Icon id="IC-78" size="sm" />
        고정 주제 <Badge>고도화</Badge>
      </h2>
      <div className={styles.shelf}>
        {BOOKS.map(({ title, color }) => (
          <button
            key={title}
            type="button"
            className={styles.book}
            style={{ background: color }}
            aria-disabled="true"
          >
            {title}
            <small>기본 자료</small>
          </button>
        ))}
      </div>
    </>
  )
}
