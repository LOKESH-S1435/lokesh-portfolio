import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { PortfolioRoutes } from './lab/CyberLab.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PortfolioRoutes><App /></PortfolioRoutes>
  </StrictMode>,
)
