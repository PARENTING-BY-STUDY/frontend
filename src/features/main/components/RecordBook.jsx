import Icon from '../../../components/Icon'
import { STATS } from '../../../constants/game'
import styles from './RecordBook.module.css'

const EVENTS = [
  { icon: 'IC-40', name: '스피드 빙고', stat: '지식' },
  { icon: 'IC-41', name: '핀포인트', stat: '논리' },
  { icon: 'IC-42', name: '스피드벨', stat: '순발력' },
  { icon: 'IC-43', name: '워드 퍼즐', stat: '감수성' },
]

// 기록장. 왼쪽은 스탯, 오른쪽은 수확제 기록과 최근 이야기
export default function RecordBook({ open, stats, festivalRecords, stories, ref }) {
  return (
    <div
      ref={ref}
      className={`${styles.book} ${open ? styles.open : ''}`}
      inert={!open}
      data-bubble-avoid=""
    >
      <div className={styles.page}>
        {STATS.map(({ key, name, max, color }) => (
          <div key={key} className={styles.stat}>
            <span>{name}</span>
            <span className={styles.bar}>
              <i style={{ width: `${Math.max(2, (stats[key] / max) * 100)}%`, background: color }} />
            </span>
            <em>
              {stats[key]}/{max}
            </em>
          </div>
        ))}
      </div>
      <div className={styles.page}>
        <div className={styles.events}>
          {EVENTS.map(({ icon, name, stat }, index) => (
            <div key={name}>
              <Icon id={icon} />
              <span>
                <b>{name}</b>
                {stat} ·{' '}
                {festivalRecords.length > 0
                  ? festivalRecords.map((grades) => grades[index]).join(' ')
                  : '기록 없음'}
              </span>
            </div>
          ))}
        </div>
        <div className={styles.stories}>
          {stories.map((story) => (
            <div key={story} className={styles.story}>
              {story}
            </div>
          ))}
        </div>
      </div>
      <i className={styles.cover} />
    </div>
  )
}
