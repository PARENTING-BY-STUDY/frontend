import { useState } from 'react'
import styles from './BirthdayPicker.module.css'

// 요일을 정하는 기준 연도(시안과 같음)
const BASE_YEAR = 2026
// 서버가 2월 29일도 받으므로 날짜 수는 윤년으로 센다.
const LEAP_YEAR = 2028
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']
const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1)

// 위에서 달을 고르고 아래에서 날짜를 고른다. 날짜를 눌러야 생일이 바뀐다.
export default function BirthdayPicker({ month, day, onChange }) {
  const [shown, setShown] = useState(month)
  const blanks = new Date(BASE_YEAR, shown - 1, 1).getDay()
  const lastDay = new Date(LEAP_YEAR, shown, 0).getDate()

  return (
    <div className={styles.calendar} role="group" aria-label="생일">
      <div className={styles.months}>
        {MONTHS.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={value === shown}
            onClick={() => setShown(value)}
          >
            {value}월
          </button>
        ))}
      </div>
      <div className={styles.weekdays} aria-hidden="true">
        {WEEKDAYS.map((name) => (
          <i key={name}>{name}</i>
        ))}
      </div>
      <div className={styles.days}>
        {Array.from({ length: lastDay }, (_, index) => index + 1).map((value) => (
          <button
            key={value}
            type="button"
            style={value === 1 ? { gridColumnStart: blanks + 1 } : undefined}
            aria-label={`${shown}월 ${value}일`}
            aria-pressed={shown === month && value === day}
            onClick={() => onChange({ month: shown, day: value })}
          >
            {value}
          </button>
        ))}
      </div>
    </div>
  )
}
