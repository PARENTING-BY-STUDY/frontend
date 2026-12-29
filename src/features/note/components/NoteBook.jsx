import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import { pace } from '../../../store/paceStore'
import styles from './NoteBook.module.css'

const SWAP_MS = 380 // 쪽이 반쯤 넘어갔을 때 글을 바꾼다
const TURN_MS = 760
const PAGE_MARGIN = 12

// 결과: 쪽마다 [{ index, top }]. top이면 새 쪽 맨 위에 온 조각이다.
function splitPages(samples, paper) {
  const [header, ...units] = samples.children
  const limit = paper.clientHeight - PAGE_MARGIN
  const pages = [[]]
  paper.replaceChildren(header.cloneNode(true))
  units.forEach(({ children: [normal, atTop] }, index) => {
    const copy = normal.cloneNode(true)
    paper.append(copy)
    if (copy.offsetTop + copy.offsetHeight > limit) {
      paper.replaceChildren((atTop ?? normal).cloneNode(true))
      pages.push([{ index, top: true }])
    } else {
      pages.at(-1).push({ index, top: false })
    }
  })
  paper.replaceChildren()
  return pages
}

// 펼친 정리 노트. units를 위에서부터 채우다 넘치면 다음 쪽으로 넘긴다.
// units: [{ key, node, atTop, joined }] - atTop은 새 쪽 맨 위에 올 때 대신 그릴 모양
// ref.turn(1 | -1): 쪽을 넘긴다. 넘길 쪽이 없으면 onEdge를 부른다.
export default function NoteBook({
  header,
  units,
  startAtEnd = false,
  fading,
  entering,
  hasPrevious,
  hasNext,
  onEdge,
  children,
  ref,
}) {
  const [pages, setPages] = useState([[]])
  const [spread, setSpread] = useState(startAtEnd ? Infinity : 0)
  const [turning, setTurning] = useState(null) // { direction, to }
  const [swapped, setSwapped] = useState(false)
  const [fontReady, setFontReady] = useState(false)
  const bookRef = useRef(null)
  const samplesRef = useRef(null)
  const paperRef = useRef(null)

  const lastSpread = Math.ceil(pages.length / 2) - 1
  const current = Math.min(spread, lastSpread)

  // 보이지 않는 같은 크기의 쪽에 실제로 쌓아 보고 나눈다. 나뉜 자리가 달라질 때만 다시 그린다.
  useLayoutEffect(() => {
    const next = splitPages(samplesRef.current, paperRef.current)
    if (JSON.stringify(next) !== JSON.stringify(pages)) setPages(next)
  }, [pages, units, header, fontReady])
  // 손글씨 글꼴은 늦게 오므로 받은 뒤 다시 나눈다.
  useEffect(() => {
    let alive = true
    document.fonts
      .load('36px "Nanum Pen Script"', '가a')
      .then(() => document.fonts.ready)
      .then(() => alive && setFontReady(true))
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    if (!turning) return undefined
    const swap = setTimeout(() => {
      setSpread(turning.to)
      setSwapped(true)
    }, pace(SWAP_MS))
    const finish = setTimeout(() => setTurning(null), pace(TURN_MS))
    return () => {
      clearTimeout(swap)
      clearTimeout(finish)
    }
  }, [turning])

  const canTurn = (direction) =>
    direction > 0 ? current < lastSpread || hasNext : current > 0 || hasPrevious

  const turn = (direction) => {
    if (turning || fading) return
    const to = current + direction
    if (to < 0 || to > lastSpread) {
      if (canTurn(direction)) onEdge(direction)
      return
    }
    setSwapped(false)
    setTurning({ direction, to })
  }
  useImperativeHandle(ref, () => ({ turn }))

  // 양쪽 쪽의 바깥 절반을 누르면 넘어간다.
  const directionAt = (event) => {
    if (event.target.closest('button, [data-note-control]')) return 0
    const box = bookRef.current.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width
    if (x > 0.732 && canTurn(1)) return 1
    if (x < 0.261 && canTurn(-1)) return -1
    return 0
  }

  const renderPage = (number) => (
    <div className={styles.page}>
      {number === 0 && header}
      {pages[number]?.map(({ index, top }) => {
        const unit = units[index]
        return (
          unit && (
            <div key={unit.key} className={unit.joined && !top ? styles.joined : styles.unit}>
              {top ? (unit.atTop ?? unit.node) : unit.node}
            </div>
          )
        )
      })}
    </div>
  )
  const dim = fading || (turning && !swapped)

  return (
    <div
      ref={bookRef}
      className={`${styles.book} ${dim ? styles.dim : ''} ${entering ? styles.entering : ''}`}
      data-bubble-avoid=""
      onMouseMove={(event) => {
        bookRef.current.style.cursor = directionAt(event) ? 'pointer' : ''
      }}
      onClick={(event) => {
        const direction = directionAt(event)
        if (direction) turn(direction)
      }}
    >
      {renderPage(current * 2)}
      {renderPage(current * 2 + 1)}
      {turning && (
        <div
          className={`${styles.leaf} ${turning.direction > 0 ? styles.forward : styles.backward}`}
        >
          <i className={styles.front} />
          <i className={styles.back} />
        </div>
      )}
      {children}
      <div className={styles.measure} inert aria-hidden="true">
        <div ref={samplesRef} className={styles.page}>
          <div>{header}</div>
          {units.map(({ key, node, atTop, joined }) => (
            <div key={key}>
              <div className={joined ? styles.joined : styles.unit}>{node}</div>
              {atTop && <div className={styles.unit}>{atTop}</div>}
            </div>
          ))}
        </div>
        <div ref={paperRef} className={styles.page} />
      </div>
    </div>
  )
}
