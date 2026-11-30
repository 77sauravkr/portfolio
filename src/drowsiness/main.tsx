import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../styles.css'
import './drowsiness.css'
import { Detector } from './Detector'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Detector />
  </StrictMode>,
)
