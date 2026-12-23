import { useEffect } from 'react'
import { useReactive } from '@lotexiu/react'
import { desk } from '@lotexiu/atlas/core/desk'
import { deskTheme } from '@lotexiu/atlas/themes/engine'
import type { TStyleInfo } from '@lotexiu/atlas/themes/types'
import { PhysicsLayer } from '../effects/PhysicsLayer'
import { WallpaperLayer } from '../ui/wallpaper-layer'
import { wallpaper, wallpaperEnabled } from '@lotexiu/atlas/core/wallpaper'
import { Taskbar } from './Taskbar'
import { DesktopIcons } from './DesktopIcons'
import { ContextMenuHost } from './ContextMenuHost'
import { LockScreen } from './LockScreen'
import { ShortcutDialog } from './ShortcutDialog'
import { cursorChoice } from '@lotexiu/atlas/core/panel'
import { WindowView } from './WindowView'
import { NotificationToasts } from './Notifications'
import { installSounds } from '@lotexiu/atlas/core/sounds'
import { installWindowKeys } from '@lotexiu/atlas/shell/window-keys'
import { SnapPreview } from './SnapPreview'
import { WindowOverview } from './WindowOverview'
import { WindowSwitcherView } from './WindowSwitcherView'
import { BACKGROUNDS } from '../themes/registry'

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
	useEffect(() => installSounds(), [])
	useEffect(() => installWindowKeys(), [])
	const windows = useReactive(desk.windows)
	const cursor = useReactive(cursorChoice)
	useEffect(() => {
		document.documentElement.dataset.cursor = cursor ?? 'default'
	}, [cursor])
	const info = useReactive(deskTheme.components) as TStyleInfo
	const Background = info.backdrop === undefined ? undefined : BACKGROUNDS[info.backdrop]
	const wallpaperOn = useReactive(wallpaperEnabled)
	const currentWallpaper = useReactive(wallpaper)
	const showWallpaper = wallpaperOn && currentWallpaper !== undefined
	const stableOrder = [...windows].sort((left, right) => left.id.localeCompare(right.id))

	return (
		<div className="desk">
			<div className="desk-background">{showWallpaper ? <WallpaperLayer /> : Background === undefined ? null : <Background />}</div>
			<DesktopIcons />
			{stableOrder.map((managed) => (
				<WindowView key={managed.id} managed={managed} />
			))}
			<SnapPreview />
			<PhysicsLayer />
			<Taskbar />
			<ShortcutDialog />
			<WindowOverview />
			<WindowSwitcherView />
			<ContextMenuHost />
			<NotificationToasts />
			<LockScreen />
		</div>
	)
}
