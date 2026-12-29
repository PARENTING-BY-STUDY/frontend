// 간단한 LaTeX 수식을 그릴 나무 모양으로 바꾼다. 모르는 명령은 이름 그대로 남긴다.
const SYMBOLS = {
  cdot: '·', times: '×', div: '÷', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', approx: '≈',
  to: '→', rightarrow: '→', Rightarrow: '⇒', leftrightarrow: '↔', rightleftharpoons: '⇌', infty: '∞',
  pm: '±', alpha: 'α', beta: 'β', gamma: 'γ', theta: 'θ', pi: 'π', Delta: 'Δ', delta: 'δ', lambda: 'λ',
  sigma: 'σ', mu: 'μ', omega: 'ω', prime: '′', dots: '…', ldots: '…', cdots: '⋯', quad: ' ', ',': ' ',
  ';': ' ', ':': ' ', '!': '', left: '', right: '', therefore: '∴', in: '∈', subset: '⊂', cup: '∪', cap: '∩',
  circ: '∘', degree: '°', partial: '∂',
}
const OPERATORS = { sum: '∑', prod: '∏', lim: 'lim', max: 'max', min: 'min' }
const MATRIX = /^\\begin\{(pmatrix|bmatrix|vmatrix|cases)\}([\s\S]*?)\\end\{\1\}/

// 결과: 문자열 또는 { tag, ... } 의 배열
export function parseMath(source) {
  let at = 0
  const skip = () => {
    while (source[at] === ' ') at += 1
  }

  function group() {
    skip()
    if (source[at] !== '{') return [atom()].flat()
    at += 1
    const inner = sequence('}')
    at += 1
    return inner
  }

  function scripts() {
    const found = {}
    for (;;) {
      skip()
      if (source[at] === '^') {
        at += 1
        found.up = group()
      } else if (source[at] === '_') {
        at += 1
        found.down = group()
      } else return found
    }
  }

  function command() {
    const matrix = source.slice(at).match(MATRIX)
    if (matrix) {
      at += matrix[0].length
      const rows = matrix[2]
        .split('\\\\')
        .map((row) => row.split('&').map((cell) => parseMath(cell.trim())))
      return { tag: 'matrix', kind: matrix[1], rows }
    }
    const name = source.slice(at + 1).match(/^(?:[a-zA-Z]+|[\s\S])/)?.[0] ?? ''
    at += 1 + name.length
    if (name === 'frac') return { tag: 'frac', top: group(), bottom: group() }
    if (name === 'sqrt') return { tag: 'root', inner: group() }
    if (name === 'overline') return { tag: 'over', inner: group() }
    if (name === 'text' || name === 'mathrm') {
      skip()
      const end = source.indexOf('}', at)
      const text = source.slice(at + 1, end < 0 ? undefined : end)
      at = end < 0 ? source.length : end + 1
      return text
    }
    if (OPERATORS[name]) return { tag: 'operator', name, sign: OPERATORS[name], ...scripts() }
    if (name === 'int') return { tag: 'integral', ...scripts() }
    return SYMBOLS[name] ?? name
  }

  function atom() {
    const letter = source[at]
    if (letter === undefined) return ''
    if (letter === '\\') return command()
    if (letter === '{') return group()
    at += 1
    if (letter === '-') return ' − '
    return '=+<>'.includes(letter) ? ` ${letter} ` : letter
  }

  function sequence(end) {
    const nodes = []
    while (at < source.length && source[at] !== end) {
      skip()
      if (at >= source.length || source[at] === end) break
      nodes.push(atom())
      const { up, down } = scripts()
      if (up || down) nodes.push({ tag: 'scripts', up, down })
      if (source[at - 1] === ' ' && /[가-힣]/.test(source[at] ?? '')) nodes.push(' ')
    }
    return nodes.flat()
  }

  return sequence(null)
}

export const isMath = (text) => /\\[a-zA-Z]+|\^\{|_\{/.test(text)
