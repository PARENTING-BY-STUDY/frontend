import { useEffect, useRef, useState } from 'react'
import { useSoundStore } from '../store/soundStore'
import Icon from './Icon'
import Knob from './Knob'
import styles from './SoundControl.module.css'

const SOUNDS = [
  { kind: 'bgm', name: '배경음악', icon: 'IC-62' },
  { kind: 'sfx', name: '효과음', icon: 'IC-63' },
]

export default function SoundControl() {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const sound = useSoundStore()
  const muted = sound.bgm === 0 && sound.sfx === 0

  useEffect(() => {
    if (!open) return undefined
    const closeOutside = (event) => {
      if (!rootRef.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('click', closeOutside)
    return () => document.removeEventListener('click', closeOutside)
  }, [open])

  return (
    <div ref={rootRef} className={styles.root}>
      <Knob
        icon={muted ? 'IC-61' : 'IC-60'}
        tip={muted ? '음소거' : '소리'}
        muted={muted}
        aria-label="소리 조절"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      />
      {open && (
        <div className={styles.panel}>
          {SOUNDS.map(({ kind, name, icon }) => (
            <div key={kind} className={styles.row}>
              <button
                type="button"
                className={`tip ${styles.mute} ${sound[kind] === 0 ? styles.off : ''}`}
                data-tip={`${name} 끄기/켜기`}
                aria-label={`${name} 끄기/켜기`}
                onClick={() => sound.toggle(kind)}
              >
                <Icon id={icon} size="sm" />
              </button>
              <input
                type="range"
                min="0"
                max="100"
                value={sound[kind]}
                aria-label={name}
                onChange={(event) => sound.setVolume(kind, Number(event.target.value))}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
