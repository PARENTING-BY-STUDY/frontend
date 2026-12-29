import Icon from '../../../components/Icon'
import { ACTIVITIES } from '../../../constants/game'
import { blockOf, DAY_STEP_MS, lastDayOf, STAMP_MS } from '../calendarDays'
import styles from './Calendar.module.css'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']
const FIRST_WEEKDAY = 4 // 시안의 첫 요일. 게임의 달력은 실제 날짜와 관계가 없다.

// plan: 10일 묶음 세 개 [{ activityType, subject } | null]
// stamping: 지금 도장을 찍는 묶음, current: 다음에 할 묶음
export default function Calendar({ month, plan, doneCount, current, stamping, editable, onClear }) {
  return (
    <>
      <div className={styles.week} aria-hidden="true">
        {WEEKDAYS.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <div className={styles.days}>
        {Array.from({ length: FIRST_WEEKDAY }, (_, index) => (
          <span key={`blank-${index}`} />
        ))}
        {Array.from({ length: lastDayOf(month) }, (_, index) => {
          const day = index + 1
          const block = blockOf(day)
          const slot = plan[block]
          const canClear = Boolean(slot) && editable
          const names = [
            styles.day,
            slot && styles.set,
            slot && styles[slot.activityType],
            block < doneCount && styles.done,
            block === current && slot && styles.current,
            canClear && styles.editable,
            stamping === block && styles.stamping,
          ]
          return (
            <button
              key={day}
              type="button"
              className={names.filter(Boolean).join(' ')}
              style={{
                '--subject': slot?.subject?.color,
                '--delay': `${(day - block * 10 - 1) * DAY_STEP_MS}ms`,
                '--stamp': `${STAMP_MS}ms`,
              }}
              aria-label={canClear ? `${day}일 ${ACTIVITIES[slot.activityType].name} 비우기` : `${day}일`}
              tabIndex={canClear && day % 10 === 1 && day < 31 ? 0 : -1}
              aria-disabled={!canClear}
              onClick={canClear ? () => onClear(block) : undefined}
            >
              {day}
              <span className={styles.stamp}>
                {slot && <Icon id={ACTIVITIES[slot.activityType].icon} />}
              </span>
              {slot?.subject && <span className={styles.ribbon} />}
            </button>
          )
        })}
      </div>
    </>
  )
}
