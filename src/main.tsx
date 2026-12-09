import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import { MotionConfig } from 'motion/react'
import { Toaster } from 'sonner'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <App />
      <Toaster
        position="bottom-center"
        toastOptions={{
          style: {
            background: '#171717',
            color: '#ededed',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '10px',
            fontSize: '13px',
          },
        }}
      />
    </MotionConfig>
  </StrictMode>
)
