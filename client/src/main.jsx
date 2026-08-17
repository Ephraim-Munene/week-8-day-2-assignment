// main.jsx
// ============================================================
// This is the "entry point" of the React app.
// It creates the root component and renders our whole app into
// the <div id="root"> element that lives in index.html.
// ============================================================

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

// createRoot(...).render(...) is how React 18+ "mounts" an app.
// BrowserRouter gives our app routing (so we can visit / and /products/scroll).
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
