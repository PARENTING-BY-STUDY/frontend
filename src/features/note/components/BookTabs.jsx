import { useState } from 'react'
import styles from './BookTabs.module.css'

const BOOKMARKS = import.meta.glob('../../../assets/images/props/BM-*.webp', {
  eager: true,
  import: 'default',
})
const bookmark = (name) => ({ '--bookmark': `url(${BOOKMARKS[`../../../assets/images/props/${name}.webp`]})` })
const colorOf = (index) => bookmark(`BM-02${'abcde'[index % 5]}`)

// 책 위쪽 과목 책갈피. 삭제한 자료의 보관 노트는 오른쪽에 떨어뜨려 꽂는다.
export function SubjectTabs({ subjects, archived, selected, onSelect, onDelete }) {
  return (
    <div className={styles.subjects} data-note-control="">
      {subjects.map(({ id, name }, index) => (
        <button
          key={id}
          type="button"
          className="tip"
          data-tip={name}
          aria-pressed={!selected.archived && selected.id === id}
          style={colorOf(index)}
          onClick={() => onSelect({ archived: false, id })}
        >
          {name}
        </button>
      ))}
      {archived.length > 0 && <span className={styles.gap} />}
      {archived.map(({ id, name }, index) => (
        <button
          key={id}
          type="button"
          className={`tip ${styles.archived}`}
          data-tip={name}
          aria-pressed={selected.archived && selected.id === id}
          style={colorOf(index + 3)}
          onClick={() => onSelect({ archived: true, id })}
        >
          {name}
        </button>
      ))}
      {selected.archived && (
        <button type="button" className={styles.remove} onClick={onDelete}>
          노트 삭제
        </button>
      )}
    </div>
  )
}

// 오른쪽 가장자리 소주제 띠. 맨 아래 초록 띠는 보관한 플래시카드
export function ChapterTabs({ chapters, selected, showIndex, keptCount, onSelect }) {
  const [tip, setTip] = useState(null) // { text, top, left }

  // 띠 이름은 스크롤 칸에 잘리지 않게 칸 밖에 띄운다.
  const showTip = (event) => {
    const { offsetLeft, offsetTop, offsetWidth, offsetHeight, parentElement, dataset } =
      event.currentTarget
    setTip({
      text: dataset.name,
      left: parentElement.offsetLeft + offsetLeft + offsetWidth + 15,
      top: parentElement.offsetTop + offsetTop + offsetHeight / 2 - parentElement.scrollTop,
    })
  }
  const tipHandlers = {
    onMouseEnter: showTip,
    onFocus: showTip,
    onMouseLeave: () => setTip(null),
    onBlur: () => setTip(null),
  }

  return (
    <>
      <div className={styles.chapters} data-note-control="" onScroll={() => setTip(null)}>
        {showIndex && (
          <button
            type="button"
            className={`${styles.tab} ${styles.index}`}
            aria-pressed={selected === 'index'}
            onClick={() => onSelect('index')}
          >
            목차
          </button>
        )}
        {chapters.map(({ no, name }) => (
          <button
            key={no}
            type="button"
            className={styles.tab}
            data-name={name}
            aria-label={name}
            aria-pressed={selected === no}
            style={bookmark('BM-03')}
            ref={(element) => {
              if (element && selected === no) element.scrollIntoView({ block: 'nearest' })
            }}
            onClick={() => onSelect(no)}
            {...tipHandlers}
          >
            {no}
          </button>
        ))}
        {keptCount > 0 && (
          <button
            type="button"
            className={`${styles.tab} ${styles.kept}`}
            data-name={`보관 중인 플래시카드 ${keptCount}`}
            aria-label={`보관 중인 플래시카드 ${keptCount}`}
            aria-pressed={selected === 'keep'}
            style={bookmark('BM-04')}
            onClick={() => onSelect('keep')}
            {...tipHandlers}
          >
            {keptCount}
          </button>
        )}
      </div>
      {tip && (
        <div className={styles.name} style={{ left: tip.left, top: tip.top }} aria-hidden="true">
          {tip.text}
        </div>
      )}
    </>
  )
}
