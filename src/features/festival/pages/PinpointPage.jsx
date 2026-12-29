import { getPinpoint } from '../api/festivalApi'
import MatchScreen from '../components/MatchScreen'
import PinpointPlay from '../components/PinpointPlay'

export default function PinpointPage() {
  return <MatchScreen eventType="PINPOINT" getContent={getPinpoint} Play={PinpointPlay} />
}
