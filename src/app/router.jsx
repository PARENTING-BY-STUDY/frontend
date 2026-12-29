import { createBrowserRouter, Navigate } from 'react-router'
import ActivityResultPage from '../features/schedule/pages/ActivityResultPage'
import BracketPage from '../features/festival/pages/BracketPage'
import ChatPage from '../features/chat/pages/ChatPage'
import CurriculumPage from '../features/documents/pages/CurriculumPage'
import DaughterCreatePage from '../features/onboarding/pages/DaughterCreatePage'
import DebugPage from '../features/debug/pages/DebugPage'
import DocumentsPage from '../features/documents/pages/DocumentsPage'
import EndingPage from '../features/ending/pages/EndingPage'
import FestivalPage from '../features/festival/pages/FestivalPage'
import FestivalResultPage from '../features/festival/pages/FestivalResultPage'
import FlashcardPage from '../features/activity/pages/FlashcardPage'
import LoginPage from '../features/auth/pages/LoginPage'
import MainPage from '../features/main/pages/MainPage'
import MultipleChoicePage from '../features/activity/pages/MultipleChoicePage'
import NoteArrivalPage from '../features/note/pages/NoteArrivalPage'
import NotePage from '../features/note/pages/NotePage'
import PinpointPage from '../features/festival/pages/PinpointPage'
import RunawayPage from '../features/relationship/pages/RunawayPage'
import SchedulePage from '../features/schedule/pages/SchedulePage'
import SettingsPage from '../features/settings/pages/SettingsPage'
import ShortAnswerPage from '../features/activity/pages/ShortAnswerPage'
import SignupPage from '../features/auth/pages/SignupPage'
import SpeedBellPage from '../features/festival/pages/SpeedBellPage'
import SpeedBingoPage from '../features/festival/pages/SpeedBingoPage'
import StatusEventPage from '../features/relationship/pages/StatusEventPage'
import TitlePage from '../features/title/pages/TitlePage'
import TrueFalsePage from '../features/activity/pages/TrueFalsePage'
import WordPuzzlePage from '../features/festival/pages/WordPuzzlePage'
import AppLayout from './AppLayout'
import { SCREENS } from './screens'

const PAGES = {
  '/login': <LoginPage />,
  '/signup': <SignupPage />,
  '/title': <TitlePage />,
  '/daughters/new': <DaughterCreatePage />,
  '/documents': <DocumentsPage />,
  '/curriculum': <CurriculumPage />,
  '/main': <MainPage />,
  '/note/arrival': <NoteArrivalPage />,
  '/note': <NotePage />,
  '/schedule': <SchedulePage />,
  '/activity/result': <ActivityResultPage />,
  '/activity/flashcard': <FlashcardPage />,
  '/activity/ox': <TrueFalsePage />,
  '/activity/multiple-choice': <MultipleChoicePage />,
  '/activity/short-answer': <ShortAnswerPage />,
  '/chat': <ChatPage />,
  '/festival': <FestivalPage />,
  '/festival/bracket': <BracketPage />,
  '/festival/speed-bingo': <SpeedBingoPage />,
  '/festival/pinpoint': <PinpointPage />,
  '/festival/speed-bell': <SpeedBellPage />,
  '/festival/word-puzzle': <WordPuzzlePage />,
  '/festival/result': <FestivalResultPage />,
  '/status-event': <StatusEventPage />,
  '/runaway': <RunawayPage />,
  '/ending': <EndingPage />,
  '/settings': <SettingsPage />,
  '/debug': <DebugPage />,
}

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      ...SCREENS.map(({ path, dim, exit }) => ({
        path,
        handle: { dim, exit },
        element: PAGES[path],
      })),
      { path: '*', element: <Navigate to="/login" replace /> },
    ],
  },
])
