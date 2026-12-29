import { getSpeedBingo } from '../api/festivalApi'
import MatchScreen from '../components/MatchScreen'
import SpeedBingoPlay from '../components/SpeedBingoPlay'

export default function SpeedBingoPage() {
  return <MatchScreen eventType="SPEED_BINGO" getContent={getSpeedBingo} Play={SpeedBingoPlay} />
}
