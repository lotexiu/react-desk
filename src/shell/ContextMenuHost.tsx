import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Menu } from '@lotexiu/typescript'
import { useLayer, useOutsidePointer, usePart, useReactive, useSubscribe } from '@lotexiu/react'
import { closeContextMenu, contextMenu, contextMenuPosition } from '@lotexiu/atlas/core/context-menu'
import type { TContextMenuState } from '@lotexiu/atlas/core/context-menu'
import { MenuEntry } from '../ui/navigation-controls'

function OpenContextMenu({ state }: { state: TContextMenuState }) {
	const control = useMemo(
		() => new Menu<unknown, string>({
			items: state.actions.map((action, index) => ({ value: String(index), label: action.label, disabled: action.disabled ?? false })),
			onAction: (key) => state.actions[Number(key)]?.run(),
		}),
		[state]
	)
	const menu = usePart(() => control.parts.menu(), [control])
	const entries = useReactive(control.collection.entries)
	const rootReference = useRef<HTMLDivElement>(null)
	const [position, setPosition] = useState({ x: state.x, y: state.y })
	const open = useReactive(control.value)
	useEffect(() => {
		control.show()
	}, [control])
	useLayoutEffect(() => {
		const element = rootReference.current
		if (!open || element === null) return
		setPosition(contextMenuPosition(state, element.getBoundingClientRect()))
		element.focus()
	}, [state, open])
	useSubscribe(control.value, (open) => {
		if (!open && contextMenu() === state) closeContextMenu()
	})
	useOutsidePointer([rootReference], control.interactOutside, true)
	useLayer(control, control.value)
	return createPortal(
		<div {...menu} ref={rootReference} tabIndex={-1} className="popup" style={{ left: position.x, top: position.y }} onKeyDown={control.keydown} onContextMenu={(event) => event.preventDefault()}>
			{entries.map((entry) => (
				<MenuEntry key={entry.key} control={control} itemKey={entry.key} label={entry.label} />
			))}
		</div>,
		document.body
	)
}

export function ContextMenuHost() {
	const state = useReactive(contextMenu)
	return state === undefined ? null : <OpenContextMenu key={`${state.x}-${state.y}-${state.actions.length}`} state={state} />
}
