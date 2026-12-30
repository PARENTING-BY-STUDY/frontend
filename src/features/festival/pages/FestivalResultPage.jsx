import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import trophyImage from '../../../assets/images/props/TR-01.webp'
import Button from '../../../components/Button'
import Icon from '../../../components/Icon'
import Paper from '../../../components/Paper'
import Arena from '../components/Arena'
import FestivalStatus from '../components/FestivalStatus'
import GradeMark from '../components/GradeMark'
import { DaughterSpeaker } from '../components/Speakers'
import { EVENTS, PLACES } from '../constants'
import { useFestival, useReloadGame } from '../hooks/useFestival'
import styles from './FestivalResultPage.module.css'

export default function FestivalResultPage() {
  const navigate = useNavigate()
  const { festival, game, noGame, events, isLoading, error, refetch } = useFestival()
  const reloadGame = useReloadGame()
  const [leaving, setLeaving] = useState(false)

  if (isLoading || error || !events) {
    return (
      <>
        <Arena podium />
        <FestivalStatus noGame={noGame} error={error} onRetry={refetch} />
      </>
    )
  }
  const { result, selectedEvent } = events
  if (!result) return <Navigate to="/festival" replace />

  const event = EVENTS[selectedEvent]
  const place = PLACES[result.place]
  const receive = async () => {
    setLeaving(true)
    await reloadGame()
    navigate('/main', { replace: true })
  }

  return (
    <>
      <Arena podium />
      <Paper className={styles.board}>
        {result.place === 'CHAMPION' && (
          <img className={styles.trophy} src={trophyImage} alt="우승 트로피" />
        )}
        <div className={styles.title}>
          <Icon id="IC-95" size="lg" />
          {festival.year}년차 수확제 토너먼트
        </div>
        <div className={styles.row}>
          <Icon id={event.icon} className={styles.icon} />
          <span className={styles.event}>
            <b>{event.name}</b>
            <small>{event.stat}</small>
          </span>
          <b className={styles.place}>{place.name}</b>
          <GradeMark grade={result.grade} />
          <b>
            {event.stat} +{result.statBonus}
          </b>
          <b className={styles.gold}>
            <Icon id="IC-85" size="sm" className={styles.icon} />
            {result.gold}
          </b>
        </div>
        <div className={styles.actions}>
          <Button primary disabled={leaving} onClick={receive}>
            받기
          </Button>
        </div>
      </Paper>
      <DaughterSpeaker daughter={game.daughter} emotion={game.emotion} line={place.resultLine} />
    </>
  )
}
