// 서버의 원문 위치(p.4, p.4-5, p.4 · 2줄)를 화면 말(4쪽, 4~5쪽, 4쪽 2줄)로 바꾼다. 쪽이 아닌 위치는 그대로 보인다.
export function locatorText(locator) {
  const page = /^p\.?\s*(\d+)(?:\s*[-~]\s*(\d+))?(?:\s*·\s*(\d+줄))?$/i.exec(locator)
  if (!page) return locator
  const [, from, to, line] = page
  return `${to ? `${from}~${to}` : from}쪽${line ? ` ${line}` : ''}`
}
