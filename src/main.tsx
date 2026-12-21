import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import './index.css'
import App from './App.tsx'

// Restore the saved theme before rendering the application.
const savedDarkMode = localStorage.getItem('devflow-dark-mode')
document.documentElement.classList.toggle(
  'light-mode',
  savedDarkMode === 'false',
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)

