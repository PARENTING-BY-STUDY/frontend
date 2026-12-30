import FlowChart from './FlowChart'
import styles from './NoteBlock.module.css'
import NoteText, { Formula } from './NoteText'

// 노트 칸 하나. onSource를 주면 근거 문장이 있는 쪽수를 누를 수 있다.
export default function NoteBlock({ block, onSource }) {
  const source = <Source source={block.source} onOpen={onSource} />
  const footer = block.source && <div className={styles.footer}>{source}</div>

  switch (block.kind) {
    case 'qa':
      return (
        <div className={styles.questions}>
          {block.items.map((item) => (
            <QuestionRow key={item.question} item={item}>
              {item.source ? <Source source={item.source} onOpen={onSource} /> : source}
            </QuestionRow>
          ))}
        </div>
      )
    case 'map':
      return (
        <div className={styles.map}>
          <div className={`${styles.node} ${styles.top}`}>{block.top}</div>
          <div className={styles.branches}>
            {[block.left, block.right].map((pairs, side) => (
              <div key={side}>
                {pairs.map(([label, concept], index) => (
                  <div key={index} className={styles.branch}>
                    <div className={styles.link}>{label}</div>
                    <div className={styles.node}>{concept}</div>
                  </div>
                ))}
              </div>
            ))}
          </div>
          {footer}
        </div>
      )
    case 'table':
      return (
        <>
          <table className={`${styles.table} ${block.headless ? styles.headless : ''}`}>
            {!block.headless && (
              <thead>
                <tr>
                  {block.head.map((cell, index) => (
                    <th key={index} scope="col">
                      <NoteText>{cell}</NoteText>
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, index) => {
                    const Cell = index === 0 ? 'th' : 'td'
                    return (
                      <Cell key={index} scope={index === 0 ? 'row' : undefined}>
                        <NoteText>{cell}</NoteText>
                      </Cell>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          {footer}
        </>
      )
    case 'card':
      return (
        <div className={styles.card}>
          <div className={styles.cardTitle}>
            <NoteText>{block.row[0]}</NoteText>
          </div>
          <dl>
            {block.head.slice(1).map((name, index) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>
                  <NoteText>{block.row[index + 1]}</NoteText>
                </dd>
              </div>
            ))}
          </dl>
          {footer}
        </div>
      )
    case 'timeline':
      return (
        <>
          <ol className={styles.timeline}>
            {block.items.map((item, index) => (
              <li key={index}>
                {item.date && <b>{item.date}</b>}
                <span>
                  <NoteText>{item.text}</NoteText>
                </span>
                <Source source={item.source} onOpen={onSource} />
              </li>
            ))}
          </ol>
          {footer}
        </>
      )
    case 'formula':
      return (
        <div>
          <div className={styles.formula}>
            <Formula source={block.formula} />
          </div>
          <div className={styles.formulaNote}>{block.note && <NoteText>{block.note}</NoteText>}</div>
          {block.examples.length > 0 && (
            <div className={styles.examples}>
              {block.examples.map((line, index) => (
                <div key={index}>
                  <Formula source={line} />
                </div>
              ))}
            </div>
          )}
          {source}
        </div>
      )
    case 'math':
      return (
        <div>
          <div className={`${styles.formula} ${styles.math}`}>
            {block.lines.map((line, index) => (
              <div key={index}>
                <Formula source={line} />
              </div>
            ))}
          </div>
          {block.note && <div className={styles.formulaNote}>{block.note}</div>}
          {block.steps.length > 0 && (
            <div className={`${styles.examples} ${styles.steps}`}>
              {block.steps.map(({ label, formula }, index) => (
                <div key={index}>
                  {label && <span className={styles.stepLabel}>{label} </span>}
                  {formula && <Formula source={formula} />}
                </div>
              ))}
            </div>
          )}
          {footer}
        </div>
      )
    case 'excerpt':
      return (
        <div>
          {block.items.map(({ quote, note }, index) => (
            <div key={index} className={styles.excerpt}>
              <div className={styles.quote}>{quote}</div>
              <div className={styles.quoteNote}>
                ↳ <NoteText>{note}</NoteText>
              </div>
            </div>
          ))}
          {footer}
        </div>
      )
    case 'code':
      return (
        <div className={`${styles.code} ${block.part ? styles[block.part] : ''}`}>
          <pre>
            {block.lines.map((line, index) => {
              const indent = line.length - line.trimStart().length
              return (
                <div key={index} className={styles.line} style={{ paddingLeft: `${indent + 3}ch` }}>
                  {line.trimStart() || ' '}
                </div>
              )
            })}
          </pre>
          {block.output && (
            <div className={styles.output}>
              <b>출력</b>
              <span>{block.output}</span>
            </div>
          )}
          <Notes lines={block.notes} />
          {!['first', 'middle'].includes(block.part) && footer}
        </div>
      )
    case 'confusion':
      return (
        <div className={styles.confusion}>
          <b>헷갈림!</b> {block.title}
          <div>
            {block.detail} {source}
          </div>
        </div>
      )
    case 'summary':
      return (
        <div className={styles.summary}>
          <b>요약</b> {block.text}
          {/* 요약도 다른 칸처럼 근거가 된 원문 위치를 보여 준다. (DOC-006) */}
          {footer}
        </div>
      )
    case 'figure':
      return (
        <figure className={styles.figure}>
          <div className={styles.image} style={{ aspectRatio: block.ratio }}>
            {block.src && <img src={block.src} alt="" />}
          </div>
          <figcaption>{block.caption}</figcaption>
          <Notes lines={block.notes} />
          {footer}
        </figure>
      )
    case 'flow':
      return (
        <div>
          <FlowChart {...block} />
          {footer}
        </div>
      )
    default:
      return (
        <div className={styles.text}>
          {block.lines.map((line, index) => (
            <div key={index}>
              <NoteText>{line}</NoteText>
            </div>
          ))}
          {footer}
        </div>
      )
  }
}

export function QuestionRow({ item, children }) {
  return (
    <>
      <div className={styles.question}>{item.question}</div>
      <div className={styles.answer}>
        <div className={styles.core}>
          <NoteText>{item.core}</NoteText>
        </div>
        {item.details?.map((line, index) => (
          <div key={index} className={styles.detail}>
            · <NoteText>{line}</NoteText>
          </div>
        ))}
        {children}
      </div>
    </>
  )
}

function Notes({ lines }) {
  return lines.map((line, index) => (
    <div key={index} className={styles.note}>
      ↳ <NoteText>{line}</NoteText>
    </div>
  ))
}

function Source({ source, onOpen }) {
  if (!source) return null
  if (!source.excerpt || !onOpen) return <span className={styles.source}>{source.page}</span>
  return (
    <button
      type="button"
      className={`${styles.source} ${styles.openable}`}
      onClick={() => onOpen(source)}
    >
      {source.page}
    </button>
  )
}
