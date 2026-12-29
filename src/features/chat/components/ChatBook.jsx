import { useState } from 'react'
import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import Daughter from '../../../components/Daughter'
import Icon from '../../../components/Icon'
import Paper from '../../../components/Paper'
import RetryNotice from '../../../components/RetryNotice'
import { EMOTIONS } from '../../../constants/game'
import { villageNewsOf } from '../api/chatMock'
import { useChat, useEndChat } from '../hooks/useChat'
import styles from './ChatBook.module.css'
import ChatLog from './ChatLog'

const DAUGHTER_X = 1560
const MAX_LENGTH = 80
const TOPICS = [
  { card: 'VILLAGE_NEWS', name: '마을 소식', icon: 'IC-91' },
  { card: 'FRIEND_STORY', name: '친구 이야기', icon: 'IC-92' },
  { card: 'STUDY', name: '공부 질문', icon: 'IC-15' },
  { card: 'WORRY', name: '고민 들어주기', icon: 'IC-93' },
]

export default function ChatBook({ gameId, slotId, game }) {
  const { daughter, emotion, month } = game
  const [text, setText] = useState('')
  const chat = useChat({ gameId, slotId, emotion })
  const ending = useEndChat({ gameId, slotId })
  const { name: emotionName, face } = EMOTIONS[emotion]

  const submit = (event) => {
    event.preventDefault()
    const message = text.trim()
    if (!message || chat.closed || chat.sending) return
    chat.send(message)
    setText('')
  }

  return (
    <>
      <Paper className={styles.book}>
        <div className={styles.top}>
          <h2 className={styles.title}>
            <Icon id="IC-04" />
            {daughter.name}
          </h2>
          <Badge>{emotionName}</Badge>
          {ending.failed && <RetryNotice onRetry={ending.end} />}
          {/* 기억 노트는 고도화 기능이라 자리만 둔다. */}
          <span className="tip" data-tip="기억 노트">
            <Button aria-label="기억 노트" aria-disabled="true">
              <Icon id="IC-30" size="sm" />
              <Badge className={styles.later}>고도화</Badge>
            </Button>
          </span>
          <Button primary onClick={ending.end}>
            대화 끝
          </Button>
        </div>
        <div className={styles.news}>
          <Icon id="IC-91" size="sm" />
          <b>
            {month}월 마을 소식 · {villageNewsOf(month)}
          </b>
        </div>
        <ChatLog
          name={daughter.name}
          messages={chat.messages}
          typing={chat.typing}
          canResend={chat.canResend}
          onResend={chat.resend}
        />
        <div className={styles.topics}>
          {TOPICS.map(({ card, name, icon }) => (
            <button
              key={card}
              type="button"
              aria-pressed={chat.topicCard === card}
              disabled={chat.closed}
              onClick={() => chat.pickTopic(card)}
            >
              <Icon id={icon} size="sm" />
              {name}
            </button>
          ))}
        </div>
        <form className={styles.form} onSubmit={submit}>
          <input
            aria-label="딸에게 말하기"
            placeholder={chat.closed ? '이번 휴식 대화 끝' : '딸에게 말하기'}
            maxLength={MAX_LENGTH}
            autoComplete="off"
            value={text}
            disabled={chat.closed}
            onChange={(event) => setText(event.target.value)}
          />
          {chat.remaining !== null && (
            <span
              className={`tip ${styles.count} ${chat.remaining === 0 ? styles.none : ''}`}
              data-tip="남은 대화"
            >
              <Badge>{chat.remaining}</Badge>
            </span>
          )}
          <Button type="submit" primary aria-label="보내기" disabled={chat.closed}>
            <Icon id="IC-68" size="sm" />
          </Button>
        </form>
      </Paper>
      <Daughter x={DAUGHTER_X} age={daughter.age} face={face} />
    </>
  )
}
