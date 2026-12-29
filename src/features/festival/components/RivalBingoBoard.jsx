import Paper from '../../../components/Paper'
import { cellsInLines } from '../bingoLines'
import boardStyles from './BingoBoard.module.css'
import styles from './RivalBingoBoard.module.css'

// 상대 빙고판. 같은 판을 작게 줄이고 글자만 뺀다.
export default function RivalBingoBoard({ marks }) {
  const lined = cellsInLines(marks)

  return (
    <div className={styles.holder} role="img" aria-label={`상대 빙고판, 맞힌 칸 ${marks.length}개`}>
      <Paper className={styles.paper}>
        <div className={boardStyles.board}>
          {Array.from({ length: 9 }, (_, index) => {
            const names = [
              boardStyles.cell,
              marks.includes(index) && boardStyles.hit,
              lined.has(index) && boardStyles.lined,
            ]
            return <i key={index} className={names.filter(Boolean).join(' ')} />
          })}
        </div>
      </Paper>
    </div>
  )
}
