// content가 칸 모양을 그대로 적은 JSON이면 그 모양을 쓴다. 그림·흐름·여러 줄 수식은 이 형식으로만 그릴 수 있다.
const page = (value) => (value ? { page: value, excerpt: '' } : null)

const LAYOUTS = {
  qa: ({ items }) => ({
    kind: 'qa',
    items: items.map(({ q, core, det, a = [], p }) => ({
      question: q,
      core: core ?? a[0],
      details: det ?? a.slice(1),
      source: page(p),
    })),
  }),
  map: ({ top, l, r }) => ({ kind: 'map', top, left: l, right: r }),
  table: ({ head, rows }) => ({ kind: 'table', head, rows }),
  timeline: ({ items }) => ({
    kind: 'timeline',
    items: items.map(({ d, t, p }) => ({ date: d, text: t, source: page(p) })),
  }),
  formula: ({ f, note, ex = [] }) => ({ kind: 'formula', formula: f, note, examples: ex }),
  math: ({ lines, note, steps = [] }) => ({
    kind: 'math',
    lines,
    note,
    steps: steps.map(({ t, m }) => ({ label: t, formula: m })),
  }),
  quote: ({ items }) => ({ kind: 'excerpt', items: items.map(({ q, n }) => ({ quote: q, note: n })) }),
  code: ({ lines, out = '', notes = [] }) => ({ kind: 'code', lines, output: out, notes }),
  warn: ({ t, d }) => ({ kind: 'confusion', title: t, detail: d }),
  summary: ({ t }) => ({ kind: 'summary', text: t }),
  fig: ({ ratio = '4/3', src, cap, notes = [] }) => ({ kind: 'figure', ratio, src, caption: cap, notes }),
  flow: ({ mode, nodes, e = [], c, h, in: start }) => ({
    kind: 'flow',
    mode,
    nodes: nodes.map(({ t, s }) => ({ title: t, note: s })),
    links: e,
    center: c,
    height: h,
    start,
  }),
}

export function readLayout(content) {
  if (!content.trimStart().startsWith('{')) return null
  try {
    const value = JSON.parse(content)
    const layout = LAYOUTS[value.type]?.(value)
    return layout ? { ...layout, source: page(value.p) } : null
  } catch {
    return null
  }
}
