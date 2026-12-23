import { useReactive } from '@lotexiu/react'
import type { TDeskWindow } from '@lotexiu/atlas/core/desk'
import { openContextMenu } from '@lotexiu/atlas/core/context-menu'
import { windowActions } from '@lotexiu/atlas/shell/actions'
import { AppIcon } from './app-icon'

const ICON_SIZE = 32

export function WindowCard({ managed, chosen, choose }: { managed: TDeskWindow; chosen?: boolean; choose: () => void }) {
	const state = useReactive(managed.frame.state)
	return (
		<button type="button" className="window-card" title={managed.data.app.title} data-chosen={chosen ? '' : undefined} data-minimized={state === 'minimized' ? '' : undefined} onClick={choose} onContextMenu={(event) => openContextMenu(event, windowActions(managed))}>
			<AppIcon name={managed.data.app.icon} size={ICON_SIZE} />
			<span>{managed.data.app.title}</span>
		</button>
	)
}
