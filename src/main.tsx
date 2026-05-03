import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { DBProvider } from './lib/dbContext'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DBProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </DBProvider>
  </StrictMode>,
)
