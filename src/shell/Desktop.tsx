import { useEffect } from 'react'
import { useReactive } from '@lotexiu/react'
import { desk, openApp } from '../core/desk'
import { deskTheme } from '../themes/engine'
import type { TStyleInfo } from '../themes/types'
import { APPS, DESKTOP_SHORTCUTS } from '../apps/registry'
import { PhysicsLayer } from '../effects/PhysicsLayer'
import { WallpaperLayer } from '../ui/wallpaper-layer'
import { wallpaper, wallpaperEnabled } from '../core/wallpaper'
import { Taskbar } from './Taskbar'
import { WindowView } from './WindowView'

const SHEEN_SELECTOR = '.window-sheen'
const SHEEN_REACH = 300
const SHEEN_STYLE = 'glass'

function useMouseVariables(): void {
	useEffect(() => {
		let frame = 0
		const handleMove = (event: PointerEvent) => {
			cancelAnimationFrame(frame)
			frame = requestAnimationFrame(() => {
				if (document.documentElement.dataset.style !== SHEEN_STYLE) return
				for (const sheen of document.querySelectorAll<HTMLElement>(SHEEN_SELECTOR)) {
					const bounds = (sheen.parentElement ?? sheen).getBoundingClientRect()
					const offsetX = event.clientX - bounds.left
					const offsetY = event.clientY - bounds.top
					const reachable = offsetX > -SHEEN_REACH && offsetY > -SHEEN_REACH && offsetX < bounds.width + SHEEN_REACH && offsetY < bounds.height + SHEEN_REACH
					if (!reachable) continue
					sheen.style.setProperty('--sheen-x', `${offsetX}px`)
					sheen.style.setProperty('--sheen-y', `${offsetY}px`)
				}
			})
		}
		window.addEventListener('pointermove', handleMove, { passive: true })
		return () => {
			cancelAnimationFrame(frame)
			window.removeEventListener('pointermove', handleMove)
		}
	}, [])
}

export function Desktop() {
	useMouseVariables()
	const windows = useReactive(desk.windows)
	const info = useReactive(deskTheme.components) as TStyleInfo
	const Background = info.Background
	const wallpaperOn = useReactive(wallpaperEnabled)
	const currentWallpaper = useReactive(wallpaper)
	const showWallpaper = wallpaperOn && currentWallpaper !== undefined
	const stableOrder = [...windows].sort((left, right) => left.id.localeCompare(right.id))

	return (
		<div className="desk">
			<div className="desk-background">{showWallpaper ? <WallpaperLayer /> : Background === undefined ? null : <Background />}</div>
			<nav className="desk-icons" aria-label="Atalhos">
				{DESKTOP_SHORTCUTS.map((id) => {
					const app = APPS.find((candidate) => candidate.id === id)
					if (app === undefined) return null
					const Icon = app.icon
					return (
						<button key={id} className="desk-icon" onDoubleClick={() => openApp(app)} onClick={(event) => event.detail === 0 && openApp(app)} title={`${app.title} — duplo clique para abrir`}>
							<Icon size={30} aria-hidden />
							<span>{app.title}</span>
						</button>
					)
				})}
			</nav>
			{stableOrder.map((managed) => (
				<WindowView key={managed.id} managed={managed} />
			))}
			<PhysicsLayer />
			<Taskbar />
		</div>
	)
}
