// 서버의 원문 위치(p.4, p.4-5)를 화면 말(4쪽, 4~5쪽)로 바꾼다. 쪽이 아닌 위치는 그대로 보인다.
export function locatorText(locator) {
  const page = /^p\.\s*(\d+)(?:\s*[-~]\s*(\d+))?$/.exec(locator)
  if (!page) return locator
  return page[2] ? `${page[1]}~${page[2]}쪽` : `${page[1]}쪽`
}
