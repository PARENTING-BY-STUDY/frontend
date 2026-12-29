import { isMath, parseMath } from '../noteMath'
import styles from './NoteText.module.css'

const PIECES = /(\*\*.+?\*\*|\$[^$\n]+\$|<mark(?: class="b")?>.*?<\/mark>|<su[bp]>.*?<\/su[bp]>|<br\s*\/?>)/

// 노트 글. **강조**는 형광펜, $수식$은 수식으로 보인다. 허용한 표시 말고는 모두 글자 그대로다.
export default function NoteText({ children: text }) {
  return text.split(PIECES).map((piece, index) => {
    if (/^\*\*.+\*\*$/.test(piece)) return <Highlight key={index}>{piece.slice(2, -2)}</Highlight>
    if (/^\$[^$]+\$$/.test(piece)) return <Formula key={index} source={piece.slice(1, -1)} />
    if (/^<br/.test(piece)) return <br key={index} />
    const tagged = piece.match(/^<(mark|sub|sup)( class="b")?>(.*)<\/\1>$/)
    if (!tagged) return piece
    const [, tag, blue, inner] = tagged
    if (tag === 'mark') {
      return (
        <Highlight key={index} blue={Boolean(blue)}>
          {inner}
        </Highlight>
      )
    }
    const Tag = tag
    return (
      <Tag key={index} className={styles[tag]}>
        {inner}
      </Tag>
    )
  })
}

function Highlight({ blue = false, children }) {
  return (
    <mark className={blue ? `${styles.mark} ${styles.blue}` : styles.mark}>
      <NoteText>{children}</NoteText>
    </mark>
  )
}

// LaTeX 표시가 있으면 수식으로, 없으면 글로 보인다.
export function Formula({ source }) {
  const text = source.replace(/^\$+|\$+$/g, '')
  return isMath(text) ? <Nodes nodes={parseMath(text)} /> : <NoteText>{text}</NoteText>
}

const Nodes = ({ nodes = [] }) => nodes.map((node, index) => <Node key={index} node={node} />)

function Node({ node }) {
  if (typeof node === 'string') return node
  switch (node.tag) {
    case 'frac':
      return (
        <span className={styles.frac}>
          <span>
            <Nodes nodes={node.top} />
          </span>
          <span>
            <Nodes nodes={node.bottom} />
          </span>
        </span>
      )
    case 'root':
      return (
        <span className={styles.root}>
          √
          <span>
            <Nodes nodes={node.inner} />
          </span>
        </span>
      )
    case 'over':
      return (
        <span className={styles.over}>
          <Nodes nodes={node.inner} />
        </span>
      )
    case 'operator':
      return (
        <span className={styles.operator}>
          <span className={styles.limit}>
            <Nodes nodes={node.up} />
          </span>
          <span className={node.sign.length > 1 ? styles.word : styles.sign}>{node.sign}</span>
          <span className={styles.limit}>
            <Nodes nodes={node.down} />
          </span>
        </span>
      )
    case 'integral':
      return (
        <>
          <span className={styles.integral}>∫</span>
          {(node.up || node.down) && <Scripts up={node.up} down={node.down} />}
        </>
      )
    case 'matrix':
      return (
        <span className={`${styles.matrix} ${styles[node.kind]}`}>
          <table>
            <tbody>
              {node.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex}>
                      <Nodes nodes={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </span>
      )
    default:
      return <Scripts up={node.up} down={node.down} />
  }
}

function Scripts({ up, down }) {
  if (up && down) {
    return (
      <span className={styles.scripts}>
        <span>
          <Nodes nodes={up} />
        </span>
        <span>
          <Nodes nodes={down} />
        </span>
      </span>
    )
  }
  return up ? (
    <sup className={styles.sup}>
      <Nodes nodes={up} />
    </sup>
  ) : (
    <sub className={styles.sub}>
      <Nodes nodes={down} />
    </sub>
  )
}
