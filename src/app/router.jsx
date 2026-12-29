import { createBrowserRouter, Navigate } from 'react-router'
import LoginPage from '../features/auth/pages/LoginPage'
import AppLayout from './AppLayout'
import ScreenPlaceholder from './ScreenPlaceholder'
import { SCREENS } from './screens'

// 구현한 화면. 나머지는 임시 화면으로 보여 준다.
const PAGES = {
  '/login': <LoginPage />,
}

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      ...SCREENS.map(({ path, code, name, dim, exit }) => ({
        path,
        handle: { dim, exit },
        element: PAGES[path] ?? <ScreenPlaceholder key={path} code={code} name={name} />,
      })),
      { path: '*', element: <Navigate to="/login" replace /> },
    ],
  },
])
