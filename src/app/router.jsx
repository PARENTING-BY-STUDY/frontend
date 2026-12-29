import { createBrowserRouter, Navigate } from 'react-router'
import AppLayout from './AppLayout'
import ScreenPlaceholder from './ScreenPlaceholder'
import { SCREENS } from './screens'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      ...SCREENS.map(({ path, code, name }) => ({
        path,
        element: <ScreenPlaceholder key={path} code={code} name={name} />,
      })),
      { path: '*', element: <Navigate to="/login" replace /> },
    ],
  },
])
