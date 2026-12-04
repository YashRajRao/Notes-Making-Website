import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AppUpdateNotice from './components/Common/AppUpdateNotice.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    <AppUpdateNotice />
  </StrictMode>,
)
