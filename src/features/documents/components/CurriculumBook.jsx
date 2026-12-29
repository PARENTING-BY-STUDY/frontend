import { useState } from 'react'
import Button from '../../../components/Button'
import Ledger from '../../../components/Ledger'
import Paper from '../../../components/Paper'
import { SUBTOPIC_DETAILS, SUBTOPIC_LINKS, YEARS } from '../api/documentsMock'
import styles from './CurriculumBook.module.css'

// 지도에서 소주제 칸의 가운데 위치(%). 두 줄로 네 칸씩
const SPOTS = [8, 32, 56, 80].flatMap((y) => [
  { x: 22, y },
  { x: 78, y },
])

// 완성된 커리큘럼. 왼쪽은 6년 과정, 오른쪽은 1년차 소주제 지도
export default function CurriculumBook({ subtopics, onStart }) {
  const [openId, setOpenId] = useState(null)
  // TODO(DOC-API-017): 연차 구분이 없어 앞 순서의 여덟 개를 1년차로 보여 준다.
  const nodes = subtopics
    .toSorted((a, b) => a.position - b.position)
    .slice(0, SPOTS.length)
    .map((subtopic, index) => ({ ...subtopic, ...SPOTS[index], ...SUBTOPIC_DETAILS[index] }))
  const opened = nodes.find(({ subtopicId }) => subtopicId === openId)
  const links = SUBTOPIC_LINKS.filter((pair) => pair.every((index) => index < nodes.length))

  const left = (
    <>
      <h1 className={styles.title}>6년 과정</h1>
      <ul className={styles.years}>
        {YEARS.map(({ year, title, source }) => (
          <li key={year} className={year === 1 ? styles.now : ''}>
            <span className={styles.year}>{year}년차</span>
            <span>
              <b>{title}</b>
              <small>{source}</small>
            </span>
          </li>
        ))}
      </ul>
    </>
  )

  const right = (
    <>
      <h2 className={styles.title}>1년차 소주제</h2>
      <div className={styles.map}>
        <svg aria-hidden="true">
          <defs>
            <marker
              id="subtopic-arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto"
            >
              <path d="M0 0L10 5L0 10z" />
            </marker>
          </defs>
          {links.map(([from, to]) => (
            <line
              key={`${from}-${to}`}
              x1={`${nodes[from].x}%`}
              y1={`${nodes[from].y}%`}
              x2={`${nodes[to].x}%`}
              y2={`${nodes[to].y}%`}
              markerEnd="url(#subtopic-arrow)"
            />
          ))}
        </svg>
        {nodes.map(({ subtopicId, title, position, pages, x, y }) => (
          <button
            key={subtopicId}
            type="button"
            className={styles.node}
            style={{ left: `${x}%`, top: `${y}%` }}
            aria-pressed={subtopicId === openId}
            onClick={() => setOpenId(subtopicId)}
          >
            <b>
              {position}. {title}
            </b>
            {pages}
          </button>
        ))}
      </div>
      {opened && (
        <Paper className={styles.detail} role="status">
          <b>{opened.title}</b> <span className={styles.chip}>원문 {opened.pages}</span>
          <div>
            {opened.concepts.map((concept) => (
              <span key={concept} className={styles.chip}>
                {concept}
              </span>
            ))}
          </div>
        </Paper>
      )}
      <div className={styles.start}>
        <Button primary onClick={onStart}>
          시작
        </Button>
      </div>
    </>
  )

  return <Ledger className={styles.ledger} left={left} right={right} />
}
