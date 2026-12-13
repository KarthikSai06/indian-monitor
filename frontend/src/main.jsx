import 'leaflet/dist/leaflet.css'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './assets/liquid-theme.css'
import './assets/edition.css'
import './assets/living.css'
import { setGlassTempo } from './components/liquid-glass'
import './i18n/index.js'
import { installApiFetchSync } from './lib/loadingSync'

installApiFetchSync()
setGlassTempo('quick')

// Prevent browser autofill synthetic keydown events (where event.key is undefined)
// from crashing global shortcut handlers.
document.addEventListener(
  'keydown',
  (e) => {
    if (e.key === undefined) {
      Object.defineProperty(e, 'key', { value: '' })
    }
  },
  true,
)

createRoot(document.getElementById('root')).render(<App />)
