import { useState } from 'react'
import Button from '../../../components/Button'
import Ledger from '../../../components/Ledger'
import styles from './CurriculumBook.module.css'

const YEARS = [1, 2, 3, 4, 5, 6]
const PAGE_SIZE = 8

function GrowthPage({ year, month }) {
  return (
    <>
      <h1 className={styles.title}>6년 과정</h1>
      <ol className={styles.years} aria-label="연차별 진행 상황">
        {YEARS.map((number) => (
          <li key={number} aria-current={number === year ? 'step' : undefined}>
            {number}년 차
          </li>
        ))}
      </ol>
      <div className={styles.illustration} aria-hidden="true">
        <div className={styles.tree} data-year={year} />
      </div>
      <div className={styles.date}>
        {year}년 차 {month}월
      </div>
      <div className={styles.festival}>10월에는 수확제가 열려요</div>
    </>
  )
}

function SubjectPage({ subtopics, onStart }) {
  const [page, setPage] = useState(0)
  const [openId, setOpenId] = useState(null)
  const ordered = subtopics.toSorted((a, b) => a.position - b.position)
  const pages = Math.ceil(ordered.length / PAGE_SIZE)
  const offset = page * PAGE_SIZE
  const visible = ordered.slice(offset, offset + PAGE_SIZE)
  const opened = visible.find(({ subtopicId }) => subtopicId === openId)

  const turnPage = (next) => {
    setPage(next)
    setOpenId(null)
  }

  return (
    <>
      <div className={styles.heading}>
        <h2 className={styles.title}>자료별 소주제</h2>
        <span>총 {ordered.length}개</span>
      </div>
      <ol className={styles.topics} aria-label="학습 순서" start={offset + 1}>
        {visible.map(({ subtopicId, title, position }) => (
          <li key={subtopicId}>
            <button
              type="button"
              className={styles.topic}
              aria-pressed={subtopicId === openId}
              onClick={() => setOpenId(subtopicId === openId ? null : subtopicId)}
            >
              <b>{position}.</b>
              <span>{title}</span>
            </button>
          </li>
        ))}
      </ol>
      {opened && (
        <div key={opened.subtopicId} className={styles.detail} role="status" tabIndex={0}>
          <small>학습 순서 {opened.position} / {ordered.length}</small>
          <strong>{opened.title}</strong>
        </div>
      )}
      <div className={styles.footer}>
        {pages > 1 && (
          <nav className={styles.pages} aria-label="소주제 목록 페이지">
            <button type="button" disabled={page === 0} onClick={() => turnPage(page - 1)}>
              이전
            </button>
            <span aria-live="polite">{page + 1} / {pages}</span>
            <button type="button" disabled={page + 1 === pages} onClick={() => turnPage(page + 1)}>
              다음
            </button>
          </nav>
        )}
        <Button primary onClick={onStart}>시작</Button>
      </div>
    </>
  )
}

export default function CurriculumBook({ year, month, subtopics, onStart }) {
  return (
    <Ledger
      className={styles.ledger}
      left={<GrowthPage year={year} month={month} />}
      right={<SubjectPage subtopics={subtopics} onStart={onStart} />}
    />
  )
}
