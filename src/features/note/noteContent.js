import { readLayout } from './noteLayout'

// 노트 칸의 content(문자열)를 그리기 쉬운 모양으로 바꾼다.
// 문답 말고는 글의 형식이 정해져 있지 않아, 짐작한 형식과 다르면 글로 그대로 보인다.

const ARROW = /\s*(?:→|->|⇒|=>)\s*/
const FENCE = /```[^\n]*\n([\s\S]*?)\n?```/
const OUTPUT = /^\s*(?:출력|실행 결과|결과|Output)\s*[:：]\s*/i

const linesOf = (text) =>
  text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
const stripBullet = (line) => line.replace(/^(?:[-*•·]|↳)\s+/, '')
const splitOnce = (line, pattern) => {
  const found = line.match(pattern)
  if (!found || found.index === 0) return null
  const right = line.slice(found.index + found[0].length)
  return right ? [line.slice(0, found.index).trim(), right.trim()] : null
}

const asText = (content) => ({ kind: 'text', lines: linesOf(content) })

function parseQuestion(content) {
  const tagged = content.match(/^\s*Q\s*[:：.]\s*([\s\S]+?)\s*(?:→|->|\n|\s)\s*A\s*[:：.]\s*([\s\S]+)$/)
  const lines = linesOf(content)
  const [question, answer] = tagged
    ? [tagged[1], tagged[2]]
    : (splitOnce(content.trim(), ARROW) ?? [lines[0], lines.slice(1).join('\n')])
  if (!answer) return asText(content)
  const [core, ...details] = linesOf(answer)
  return { kind: 'qa', items: [{ question, core, details: details.map(stripBullet) }] }
}

function parseMap(content) {
  const lines = linesOf(content).map(stripBullet)
  if (lines.length === 1) {
    const nodes = lines[0].split(ARROW).filter(Boolean)
    return nodes.length > 1
      ? { kind: 'flow', mode: 'line', nodes: nodes.map((title) => ({ title })), links: [] }
      : asText(content)
  }
  const pairs = lines.slice(1).map((line) => splitOnce(line, ARROW) ?? splitOnce(line, /\s*[:：]\s*/))
  if (splitOnce(lines[0], ARROW) || pairs.some((pair) => !pair)) return asText(content)
  return {
    kind: 'map',
    top: lines[0],
    left: pairs.filter((_, index) => index % 2 === 0),
    right: pairs.filter((_, index) => index % 2 === 1),
  }
}

function parseTable(content) {
  const rows = linesOf(content)
    .filter((line) => line.includes('|') && !/^[|\s:-]+$/.test(line))
    .map((line) =>
      line
        .replace(/^\||\|$/g, '')
        .split('|')
        .map((cell) => cell.trim()),
    )
  if (rows.length < 2 || rows[0].length < 2) return asText(content)
  const [head, ...body] = rows
  return { kind: 'table', head, rows: body.map((row) => head.map((_, index) => row[index] ?? '')) }
}

function parseTimeline(content) {
  const lines = linesOf(content).map(stripBullet)
  const items = lines.length === 1 ? lines[0].split(ARROW) : lines
  if (items.length < 2) return asText(content)
  return {
    kind: 'timeline',
    items: items.map((line) => {
      const pair = splitOnce(line, /\s*(?:[:：|]|→|->)\s*|\s+[-–—]\s+/)
      return pair ? { date: pair[0], text: pair[1] } : { date: '', text: line }
    }),
  }
}

function parseFormula(content) {
  const [formula, note, ...examples] = linesOf(content)
  return note === undefined
    ? { kind: 'formula', formula, note: '', examples: [] }
    : { kind: 'formula', formula, note, examples: examples.map(stripBullet) }
}

function parseExcerpt(content) {
  const lines = linesOf(content)
  const pairs = lines.map((line) => splitOnce(line, ARROW))
  if (pairs.every(Boolean)) {
    return { kind: 'excerpt', items: pairs.map(([quote, note]) => ({ quote, note })) }
  }
  if (lines.length < 2) return asText(content)
  return {
    kind: 'excerpt',
    items: [{ quote: lines[0], note: lines.slice(1).map(stripBullet).join(' ') }],
  }
}

function parseCode(content) {
  const fenced = content.match(FENCE)
  const after = fenced ? content.slice(fenced.index + fenced[0].length) : content
  const rest = after.split(/\r?\n/)
  const outputAt = rest.findIndex((line) => OUTPUT.test(line))
  const code = fenced ? fenced[1].split(/\r?\n/) : rest.slice(0, outputAt < 0 ? undefined : outputAt)
  const tail = (fenced || outputAt >= 0 ? rest.slice(Math.max(outputAt, 0)) : []).filter((line) => line.trim())
  const output = outputAt >= 0 ? (tail[0] ?? '').replace(OUTPUT, '') : ''
  return {
    kind: 'code',
    lines: code.filter((line, index) => line.trim() || (index > 0 && index < code.length - 1)),
    output,
    notes: (outputAt >= 0 ? tail.slice(1) : tail).map((line) => stripBullet(line.trim())),
  }
}

function parseConfusion(content) {
  const [title, ...details] = linesOf(content)
  return { kind: 'confusion', title, detail: details.join(' ') }
}

const PARSERS = {
  QA: parseQuestion,
  CONCEPT_MAP: parseMap,
  COMPARISON_TABLE: parseTable,
  TIMELINE: parseTimeline,
  FORMULA_EXAMPLE: parseFormula,
  EXCERPT_EXPLANATION: parseExcerpt,
  CODE_OUTPUT: parseCode,
  COMMON_CONFUSION: parseConfusion,
  SUMMARY: (content) => ({ kind: 'summary', text: linesOf(content).join(' ') }),
}

// 'p.3'은 시안처럼 '3쪽'으로 쓴다.
const pageName = (locator) => locator.replace(/^p\.?\s*(\d+(?:\s*[-~]\s*\d+)?)$/i, '$1쪽')

function sourceOf(sources = []) {
  const pages = [...new Set(sources.map(({ locator }) => locator).filter(Boolean).map(pageName))]
  const excerpts = sources.map(({ evidenceExcerpt }) => evidenceExcerpt).filter(Boolean)
  return pages.length > 0 ? { page: pages.join(', '), excerpt: excerpts.join(' ') } : null
}

export function toNoteBlock({ type, content, sources }) {
  const text = typeof content === 'string' ? content : JSON.stringify(content ?? '')
  const layout = readLayout(text)
  if (layout) return { ...layout, source: sourceOf(sources) ?? layout.source }
  const parsed = text.trim() ? (PARSERS[type] ?? asText)(text) : asText('')
  return { ...parsed, source: sourceOf(sources) }
}

// 쪽에 채울 최소 조각으로 나눈다. joined는 앞 조각에 바로 이어 붙는다는 뜻이고,
// atTop은 그 조각이 새 쪽 맨 위에 올 때 대신 그릴 모양이다.
export function toUnits(blocks) {
  return blocks.flatMap((block) => {
    const { kind, source } = block
    if (kind === 'qa') {
      return block.items.map((item) => ({ block: { ...block, items: [item] } }))
    }
    if (kind === 'timeline') {
      return chunk(block.items, 3).map((items, index, all) => ({
        block: { ...block, items, source: index === all.length - 1 ? source : null },
        joined: index > 0,
      }))
    }
    if (kind === 'table' && block.head.length > 4) {
      return block.rows.map((row, index, all) => ({
        block: { kind: 'card', head: block.head, row, source: index === all.length - 1 ? source : null },
        joined: index > 0,
      }))
    }
    if (kind === 'table' && block.rows.length > 3) {
      return chunk(block.rows, 2).map((rows, index, all) => {
        const part = { ...block, rows, source: index === all.length - 1 ? source : null }
        return { block: { ...part, headless: index > 0 }, atTop: part, joined: index > 0 }
      })
    }
    if (kind === 'code' && block.lines.length > 10) {
      return chunk(block.lines, 8).map((lines, index, all) => {
        const last = index === all.length - 1
        const part = {
          ...block,
          lines,
          output: last ? block.output : '',
          notes: last ? block.notes : [],
          source: last ? source : null,
          part: index === 0 ? 'first' : last ? 'last' : 'middle',
        }
        return { block: part, atTop: index > 0 ? { ...part, part: 'continued' } : undefined, joined: index > 0 }
      })
    }
    return [{ block }]
  })
}

function chunk(items, size) {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size),
  )
}
