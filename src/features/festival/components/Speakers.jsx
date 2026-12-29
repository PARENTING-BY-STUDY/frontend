import { useRef, useState } from 'react'
import Daughter from '../../../components/Daughter'
import SpeechBubble from '../../../components/SpeechBubble'
import { EMOTIONS } from '../../../constants/game'
import styles from './Speakers.module.css'

// 왼쪽에 선 딸과 말
export function DaughterSpeaker({ daughter, emotion, line, no = 0 }) {
  const figureRef = useRef(null)
  return (
    <>
      <Daughter ref={figureRef} x={225} age={daughter.age} face={EMOTIONS[emotion]?.face} />
      <SpeechBubble key={no} text={line} figureRef={figureRef} />
    </>
  )
}

// 오른쪽에 선 상대와 말
export function RivalSpeaker({ rival, line, no = 0 }) {
  const figureRef = useRef(null)
  const [loadedImage, setLoadedImage] = useState(null)
  return (
    <>
      <div className={styles.rival} data-bubble-avoid="">
        <img
          ref={figureRef}
          src={rival.image}
          alt={rival.name}
          onLoad={() => setLoadedImage(rival.image)}
        />
      </div>
      {/* 자리를 잡기 전의 말풍선이 딸의 말풍선을 밀어내지 않도록 그림이 온 뒤에 띄운다. */}
      {loadedImage === rival.image && (
        <SpeechBubble key={no} text={line} figureRef={figureRef} size="sm" />
      )}
    </>
  )
}
