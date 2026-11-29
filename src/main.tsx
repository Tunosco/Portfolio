import { createRoot } from 'react-dom/client'
import '@fontsource/pixelify-sans/400.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/600.css'
import './styles/global.css'
import { App } from './ui/App'

createRoot(document.getElementById('root')!).render(<App />)
