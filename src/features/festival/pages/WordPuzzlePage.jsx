import { getWordPuzzle } from '../api/festivalApi'
import MatchScreen from '../components/MatchScreen'
import WordPuzzlePlay from '../components/WordPuzzlePlay'

export default function WordPuzzlePage() {
  return <MatchScreen eventType="WORD_PUZZLE" getContent={getWordPuzzle} Play={WordPuzzlePlay} />
}
