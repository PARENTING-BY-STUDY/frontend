import { getSpeedBell } from '../api/festivalApi'
import MatchScreen from '../components/MatchScreen'
import SpeedBellPlay from '../components/SpeedBellPlay'

export default function SpeedBellPage() {
  return <MatchScreen eventType="SPEED_BELL" getContent={getSpeedBell} Play={SpeedBellPlay} />
}
