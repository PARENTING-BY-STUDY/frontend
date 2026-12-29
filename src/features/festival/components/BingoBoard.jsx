import { cellsInLines } from '../bingoLines'
import styles from './BingoBoard.module.css'

export default function BingoBoard({ cells, missedId, disabled, onPick }) {
  const lined = cellsInLines(cells.flatMap(({ marked }, index) => (marked ? [index] : [])))

  return (
    <div className={styles.board}>
      {cells.map(({ cellId, term, marked }, index) => {
        const names = [
          styles.cell,
          marked && styles.hit,
          lined.has(index) && styles.lined,
          cellId === missedId && styles.missed,
        ]
        return (
          <button
            key={cellId}
            type="button"
            className={names.filter(Boolean).join(' ')}
            aria-pressed={marked}
            disabled={disabled}
            onClick={() => onPick(cellId)}
          >
            {term}
          </button>
        )
      })}
    </div>
  )
}
