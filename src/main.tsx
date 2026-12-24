import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@lotexiu/atlas/index.css'
import { CATALOG_ORDER, registerCatalog } from '@lotexiu/atlas/apps/catalog'
import { registerUserApps } from '@lotexiu/atlas/apps/criador/user-apps'
import { startSession } from '@lotexiu/atlas/shell/session'
import { startSystem } from '@lotexiu/atlas/system/start'
import App from './App'
import { initThemeEngine } from '@lotexiu/atlas/themes/engine'
import { initWallpaper } from '@lotexiu/atlas/core/wallpaper'

initThemeEngine()
initWallpaper()
registerCatalog(CATALOG_ORDER.map((definition) => definition.id))
registerUserApps()
startSession('react')
startSystem()

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<App />
	</StrictMode>
)
