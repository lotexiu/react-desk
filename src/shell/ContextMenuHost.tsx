import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLayer, usePart, useReactive } from '@lotexiu/react'
import { contextMenu, createContextMenu, followContextMenu, menuPosition } from '@lotexiu/atlas/core/context-menu'
import type { TContextMenu, TContextMenuState } from '@lotexiu/atlas/core/context-menu'
import { MenuEntry } from '../ui/navigation-controls'

function ContextMenuLevel({ control, state }: { control: TContextMenu; state: TContextMenuState }) {
	const menu = usePart(() => control.parts.menu(), [control])
	const entries = useReactive(control.collection.entries)
	const submenu = useReactive(control.openSubmenu)
	const open = useReactive(control.value)
	const rootReference = useRef<HTMLDivElement>(null)
	const [position, setPosition] = useState({ x: state.x, y: state.y })
	const isRoot = control.parent === undefined
	useLayoutEffect(() => {
		const element = rootReference.current
		if (!open || element === null) return
		setPosition(menuPosition(control, state, element))
		if (isRoot) element.focus()
	}, [control, state, open, isRoot])
	return createPortal(
		<>
			<div {...menu} ref={rootReference} className="popup" style={{ left: position.x, top: position.y }} onKeyDown={isRoot ? control.keydown : undefined} onContextMenu={(event) => event.preventDefault()}>
				{entries.map((entry) => (
					<MenuEntry key={entry.key} control={control} itemKey={entry.key} label={entry.label} separated={entry.item.separated} />
				))}
			</div>
			{submenu !== undefined && <ContextMenuLevel key={submenu.menuId} control={submenu} state={state} />}
		</>,
		document.body
	)
}

function OpenContextMenu({ state }: { state: TContextMenuState }) {
	const control = useMemo(() => createContextMenu(state), [state])
	useEffect(() => {
		control.show()
		return followContextMenu(control, state)
	}, [control, state])
	useLayer(control, control.value)
	return <ContextMenuLevel control={control} state={state} />
}

export function ContextMenuHost() {
	const state = useReactive(contextMenu)
	return state === undefined ? null : <OpenContextMenu key={`${state.x}-${state.y}-${state.actions.length}`} state={state} />
}
