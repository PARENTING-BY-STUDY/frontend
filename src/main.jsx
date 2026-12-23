import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// TODO: app/router.jsx, app/queryClient.js 만든 뒤 Provider 연결
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <div>parenting-by-study</div>
  </StrictMode>,
)
