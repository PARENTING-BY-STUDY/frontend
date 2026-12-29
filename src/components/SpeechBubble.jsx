import { useLayoutEffect, useRef } from 'react'
import { placeBubble } from './bubblePlacement'
import styles from './SpeechBubble.module.css'

const isVisible = (element) =>
  element.getClientRects().length > 0 && Number(getComputedStyle(element).opacity) > 0.05

// 말풍선. figureRef가 가리키는 그림(딸 또는 상대)의 머리에 꼬리를 맞춰 저절로 자리를 잡고,
// 글 길이에 따라 2.8초 이상 보였다가 사라진다.
// 가리면 안 되는 화면 부품에는 data-bubble-avoid를 붙인다. 값은 가중치이고 비우면 1이다.
// size: 'md' | 'sm'(경기 화면). 같은 말을 다시 띄우려면 key를 바꾼다.
export default function SpeechBubble({ text, figureRef, size = 'md' }) {
  const bubbleRef = useRef(null)

  useLayoutEffect(() => {
    const bubble = bubbleRef.current
    const figure = figureRef.current
    if (!bubble || !figure) return undefined

    const stage = bubble.closest('[data-stage]')
    const images = figure.matches('img') ? [figure] : [...figure.querySelectorAll('img')]

    const place = () => {
      const loaded = images.filter((image) => image.complete && image.naturalWidth)
      if (loaded.length === 0) return
      const obstacles = [...stage.querySelectorAll('[data-bubble-avoid]')]
        .filter(
          (element) =>
            element !== bubble &&
            !element.contains(bubble) &&
            !element.contains(figure) &&
            isVisible(element),
        )
        .map((element) => ({ element, weight: Number(element.dataset.bubbleAvoid) || 1 }))
      const spot = placeBubble({
        stage,
        images: loaded,
        obstacles,
        width: bubble.offsetWidth,
        height: bubble.offsetHeight,
      })
      if (!spot) return
      bubble.style.left = `${Math.round(spot.left)}px`
      bubble.style.top = `${Math.round(spot.top)}px`
      bubble.toggleAttribute('data-mirrored', spot.mirrored)
    }

    place()
    const waiting = images.filter((image) => !image.complete || !image.naturalWidth)
    waiting.forEach((image) => image.addEventListener('load', place, { once: true }))
    return () => waiting.forEach((image) => image.removeEventListener('load', place))
  }, [text, figureRef, size])

  if (!text) return null
  return (
    <div
      key={text}
      ref={bubbleRef}
      className={`${styles.bubble} ${styles[size]}`}
      style={{ '--stay': `${Math.max(2800, text.length * 120)}ms` }}
      data-bubble-avoid=""
      role="status"
    >
      {text}
    </div>
  )
}
