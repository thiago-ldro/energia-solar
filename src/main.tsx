import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/manrope/wght.css'
import '@fontsource-variable/space-grotesk/wght.css'
import { App } from './App.tsx'
import './styles.css'
import './experience.css'

const loader = document.getElementById('solar-loader')
if (loader) {
  loader.hidden = false
  loader.setAttribute('aria-valuenow', '50')
  loader.querySelector('output')!.textContent = '50%'
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
