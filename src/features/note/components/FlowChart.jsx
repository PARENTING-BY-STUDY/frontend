import styles from './FlowChart.module.css'
import NoteText from './NoteText'

const WIDTH = 570
const GAP = 0.32 // 화살표와 칸 사이 각도(라디안)

// mode 'line'은 왼쪽에서 오른쪽으로, 'cycle'은 둥근 고리로 잇는다. links[i]는 i번째 칸 다음 화살표의 말
export default function FlowChart({ mode, nodes, links = [], center, start, height = 330 }) {
  if (mode !== 'cycle') {
    return (
      <div className={styles.row}>
        {nodes.map((node, index) => (
          <span key={index} className={styles.step}>
            {index > 0 && (
              <span className={styles.arrow}>
                {links[index - 1] && <small>{links[index - 1]}</small>}→
              </span>
            )}
            <Node node={node} />
          </span>
        ))}
      </div>
    )
  }

  const tall = height * 1.5
  const centerX = WIDTH / 2
  const centerY = tall / 2
  const radius = Math.min(WIDTH, tall) / 2 - 78
  const angleOf = (index) => -Math.PI / 2 + (index * 2 * Math.PI) / nodes.length
  const at = (angle, distance = radius) => [
    centerX + distance * Math.cos(angle),
    centerY + distance * Math.sin(angle),
  ]

  return (
    <div className={styles.cycle} style={{ height: tall }}>
      <svg width={WIDTH} height={tall} aria-hidden="true">
        <defs>
          <marker
            id="flow-head"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto"
          >
            <path d="M0 0L10 5L0 10z" className={styles.head} />
          </marker>
        </defs>
        <g className={styles.arcs}>
          {nodes.map((_, index) => (
            <path
              key={index}
              markerEnd="url(#flow-head)"
              d={`M${at(angleOf(index) + GAP).join(' ')} A${radius} ${radius} 0 0 1 ${at(angleOf(index + 1) - GAP).join(' ')}`}
            />
          ))}
        </g>
      </svg>
      {nodes.map((node, index) => {
        const [left, top] = at(angleOf(index))
        return <Node key={index} node={node} style={{ left, top }} />
      })}
      {links.map((text, index) => {
        const [left, top] = at(angleOf(index + 0.5), radius + 39)
        return (
          <span
            key={index}
            className={styles.linkText}
            style={{ left: Math.max(84, Math.min(WIDTH - 60, left)), top }}
          >
            <NoteText>{text}</NoteText>
          </span>
        )
      })}
      {center && (
        <span className={styles.center} style={{ left: centerX, top: centerY }}>
          <NoteText>{center}</NoteText>
        </span>
      )}
      {start && <span className={styles.start}>{start}</span>}
    </div>
  )
}

function Node({ node, style }) {
  return (
    <span className={styles.node} style={style}>
      <NoteText>{node.title}</NoteText>
      {node.note && <small>{node.note}</small>}
    </span>
  )
}
