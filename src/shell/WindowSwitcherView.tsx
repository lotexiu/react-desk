import { useReactive } from '@lotexiu/react'
import { windowSwitcher } from '@lotexiu/atlas/core/desk'
import { focusWindow } from '@lotexiu/atlas/shell/window-element'
import { WindowCard } from '../ui/window-card'

export function WindowSwitcherView() {
	const windows = useReactive(windowSwitcher.windows)
	const chosenId = useReactive(windowSwitcher.chosenId)
	if (windows.length === 0) return null
	const choose = (id: string) => {
		windowSwitcher.cancel()
		focusWindow(id)
	}
	return (
		<div className="window-switcher" role="group" aria-label="Alternar janela">
			{windows.map((managed) => <WindowCard key={managed.id} managed={managed} chosen={managed.id === chosenId} choose={() => choose(managed.id)} />)}
			<span className="visually-hidden" role="status">{windows.find((managed) => managed.id === chosenId)?.data.app.title}</span>
		</div>
	)
}
