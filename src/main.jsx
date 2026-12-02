import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'katex/dist/katex.min.css'
import './index.css'
import './v2/v2.css'
import App from './App.jsx'

if (/[?&]static/.test(location.search)) document.documentElement.classList.add('noanim')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
