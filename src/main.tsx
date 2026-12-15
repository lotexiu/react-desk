import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './apps/catalog'
import App from './App'
import { initThemeEngine } from './themes/engine'
import { initWallpaper } from './core/wallpaper'

initThemeEngine()
initWallpaper()

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<App />
	</StrictMode>
)
