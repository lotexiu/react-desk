import { useMemo, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import { Drag, writable } from '@lotexiu/typescript'
import { useDrag, useReactive } from '@lotexiu/react'
import { openContextMenu } from '@lotexiu/atlas/core/context-menu'
import { openApp } from '@lotexiu/atlas/core/desk'
import { lockScreen } from '@lotexiu/atlas/core/lock'
import { alignShortcuts, arrangeShortcuts, iconCell, moveShortcuts, placedShortcuts, removeShortcuts, renameShortcut, restoreDefaultShortcuts, selectedShortcuts, settleShortcuts, shortcutInDirection, shortcutSnap } from '@lotexiu/atlas/core/shortcuts'
import type { TDirection, TIconCell, TShortcut } from '@lotexiu/atlas/core/shortcuts'
import { deskArea } from '@lotexiu/atlas/core/viewport'
import { APP_BY_ID } from '@lotexiu/atlas/apps/registry'
import { shortcutDialog } from '@lotexiu/atlas/core/shortcut-dialog'
import { AppIcon } from '../ui/app-icon'

const ICON_GAP = 6

const DIRECTIONS: Readonly<Record<string, TDirection>> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }

const iconElement = (surface: HTMLElement | null, id: string) => surface?.querySelector<HTMLButtonElement>(`[data-shortcut-id="${CSS.escape(id)}"]`) ?? null

type TSelectionBox = { readonly startX: number; readonly startY: number; readonly endX: number; readonly endY: number }

function openShortcut(shortcut: TShortcut): void {
	if (shortcut.url !== undefined) {
		window.open(shortcut.url, '_blank', 'noopener,noreferrer')
		return
	}
	const app = shortcut.appId === undefined ? undefined : APP_BY_ID.get(shortcut.appId)
	if (app !== undefined) openApp(app)
}

function openById(appId: string): void {
	const app = APP_BY_ID.get(appId)
	if (app !== undefined) openApp(app)
}

type TDesktopIconProps = { readonly shortcut: TShortcut; readonly selection: ReadonlySet<string>; readonly cell: TIconCell; readonly renaming: boolean; readonly onRename: (id: string | undefined) => void; readonly onKeyDown: (event: ReactKeyboardEvent<HTMLButtonElement>, shortcut: TShortcut) => void }

function RenameField({ shortcut, onDone }: { shortcut: TShortcut; onDone: () => void }) {
	const [label, setLabel] = useState(shortcut.label)
	const finished = useRef(false)
	const finish = (keep: boolean, owner?: HTMLElement | null) => {
		if (finished.current) return
		finished.current = true
		if (keep) renameShortcut(shortcut.id, label)
		owner?.focus({ preventScroll: true })
		onDone()
	}
	return (
		<input
			className="desk-icon-rename"
			aria-label="Novo nome do atalho"
			value={label}
			autoFocus
			onFocus={(event) => event.currentTarget.select()}
			onChange={(event) => setLabel(event.currentTarget.value)}
			onPointerDown={(event) => event.stopPropagation()}
			onKeyDown={(event) => {
				event.stopPropagation()
				if (event.key !== 'Enter' && event.key !== 'Escape') return
				event.preventDefault()
				finish(event.key === 'Enter', event.currentTarget.closest('button'))
			}}
			onBlur={() => finish(true)}
		/>
	)
}

function DesktopIcon({ shortcut, selection, cell, renaming, onRename, onKeyDown }: TDesktopIconProps) {
	const elementReference = useRef<HTMLButtonElement>(null)
	const drag = useMemo(() => {
		const position = writable(
			() => {
				const current = placedShortcuts().find((candidate) => candidate.id === shortcut.id)
				return { x: current?.x ?? 0, y: current?.y ?? 0 }
			},
			(next) => {
				const current = placedShortcuts().find((candidate) => candidate.id === shortcut.id)
				if (current === undefined) return
				const moving = selectedShortcuts().has(shortcut.id) ? selectedShortcuts() : new Set([shortcut.id])
				moveShortcuts(moving, next.x - current.x, next.y - current.y, deskArea())
			}
		)
		return new Drag({ value: position })
	}, [shortcut.id])
	const root = useDrag(drag, elementReference)
	const app = shortcut.appId === undefined ? undefined : APP_BY_ID.get(shortcut.appId)
	const iconName = app?.icon ?? 'ExternalLink'
	const selected = selection.has(shortcut.id)
	return (
		<button
			{...root}
			ref={elementReference}
			type="button"
			className="desk-icon"
			data-selected={selected ? '' : undefined}
			data-shortcut-id={shortcut.id}
			style={{ translate: `${shortcut.x}px ${shortcut.y}px`, width: cell.width, height: cell.height - ICON_GAP }}
			title={`${shortcut.label} — duplo clique ou Enter para abrir, F2 renomeia`}
			onKeyDown={(event) => onKeyDown(event, shortcut)}
			onFocus={(event) => {
				if (event.currentTarget.matches(':focus-visible') && !selectedShortcuts().has(shortcut.id)) selectedShortcuts.set(new Set([shortcut.id]))
			}}
			aria-pressed={selected}
			onPointerDownCapture={(event) => {
				if (event.ctrlKey || event.metaKey || event.shiftKey) selectedShortcuts.set(new Set(selected ? [...selection].filter((id) => id !== shortcut.id) : [...selection, shortcut.id]))
				else if (!selected) selectedShortcuts.set(new Set([shortcut.id]))
			}}
			onPointerUp={() => settleShortcuts(selectedShortcuts().has(shortcut.id) ? selectedShortcuts() : new Set([shortcut.id]), deskArea())}
			onDoubleClick={() => openShortcut(shortcut)}
			onContextMenu={(event) => {
				const targets = selected ? selection : new Set([shortcut.id])
				openContextMenu(event, [
					{ label: 'Abrir', run: () => openShortcut(shortcut) },
					{ label: 'Renomear', run: () => onRename(shortcut.id), disabled: targets.size > 1 },
					{ label: targets.size > 1 ? `Remover ${targets.size} atalhos` : 'Remover atalho', run: () => removeShortcuts(targets) },
				])
			}}
		>
			<AppIcon name={iconName} size={cell.glyph} />
			{renaming ? <RenameField shortcut={shortcut} onDone={() => onRename(undefined)} /> : <span>{shortcut.label}</span>}
		</button>
	)
}

function touches(box: TSelectionBox, shortcut: TShortcut, cell: TIconCell): boolean {
	const left = Math.min(box.startX, box.endX)
	const top = Math.min(box.startY, box.endY)
	const right = Math.max(box.startX, box.endX)
	const bottom = Math.max(box.startY, box.endY)
	return shortcut.x < right && shortcut.x + cell.width > left && shortcut.y < bottom && shortcut.y + cell.height > top
}

export function DesktopIcons() {
	const list = useReactive(placedShortcuts)
	const area = useReactive(deskArea)
	const selection = useReactive(selectedShortcuts)
	const cell = useReactive(iconCell)
	const snap = useReactive(shortcutSnap)
	const [renamingId, setRenamingId] = useState<string | undefined>(undefined)
	const surfaceReference = useRef<HTMLDivElement>(null)
	const [box, setBox] = useState<TSelectionBox | undefined>(undefined)
	const keptReference = useRef<readonly string[]>([])

	const localPoint = (event: ReactPointerEvent) => {
		const bounds = event.currentTarget.getBoundingClientRect()
		return { x: event.clientX - bounds.left, y: event.clientY - bounds.top }
	}

	const startSelection = (event: ReactPointerEvent<HTMLDivElement>) => {
		if (event.button !== 0 || event.target !== event.currentTarget) return
		event.currentTarget.setPointerCapture(event.pointerId)
		const { x, y } = localPoint(event)
		keptReference.current = event.ctrlKey || event.metaKey || event.shiftKey ? [...selection] : []
		selectedShortcuts.set(new Set(keptReference.current))
		setBox({ startX: x, startY: y, endX: x, endY: y })
	}

	const extendSelection = (event: ReactPointerEvent<HTMLDivElement>) => {
		if (box === undefined) return
		const { x, y } = localPoint(event)
		const next = { ...box, endX: x, endY: y }
		setBox(next)
		selectedShortcuts.set(new Set([...keptReference.current, ...list.filter((shortcut) => touches(next, shortcut, cell)).map((shortcut) => shortcut.id)]))
	}

	const finishSelection = () => setBox(undefined)

	const focusShortcut = (id: string) => iconElement(surfaceReference.current, id)?.focus()

	const openSelected = () => list.filter((shortcut) => selectedShortcuts().has(shortcut.id)).forEach(openShortcut)

	const removeSelected = () => {
		const ids = selectedShortcuts()
		if (ids.size === 0) return
		const remaining = list.filter((shortcut) => !ids.has(shortcut.id))
		removeShortcuts(ids)
		const next = remaining[0]
		requestAnimationFrame(() => (next === undefined ? surfaceReference.current?.focus() : focusShortcut(next.id)))
	}

	const handleIconKey = (event: ReactKeyboardEvent<HTMLButtonElement>, shortcut: TShortcut) => {
		const direction = DIRECTIONS[event.key]
		if (direction !== undefined) {
			event.preventDefault()
			const target = shortcutInDirection(shortcut.id, direction)
			if (target === undefined) return
			selectedShortcuts.set(new Set(event.shiftKey ? [...selectedShortcuts(), target] : [target]))
			focusShortcut(target)
			return
		}
		const actions: Record<string, () => void> = {
			Enter: openSelected,
			Delete: removeSelected,
			F2: () => setRenamingId(shortcut.id),
			Home: () => list[0] !== undefined && focusShortcut(list[0].id),
			End: () => list.at(-1) !== undefined && focusShortcut(list.at(-1)!.id),
		}
		const action = actions[event.key]
		if (action === undefined) return
		event.preventDefault()
		event.stopPropagation()
		action()
	}

	return (
		<div
			ref={surfaceReference}
			className="desk-surface"
			role="group"
			tabIndex={-1}
			aria-label="Área de trabalho"
			style={{ left: area.x, top: area.y, width: area.width, height: area.height }}
			onPointerDown={startSelection}
			onPointerMove={extendSelection}
			onPointerUp={finishSelection}
			onPointerCancel={finishSelection}
			onKeyDown={(event) => {
				if (event.key === 'Delete') removeSelected()
				if (event.key === 'Escape') selectedShortcuts.set(new Set())
				if (event.key.toLowerCase() === 'a' && (event.ctrlKey || event.metaKey)) {
					event.preventDefault()
					selectedShortcuts.set(new Set(list.map((shortcut) => shortcut.id)))
				}
			}}
			onContextMenu={(event) => {
				if (event.target !== event.currentTarget) return
				openContextMenu(event, [
					{ label: 'Novo atalho…', run: () => shortcutDialog.show() },
					{ label: 'Organizar atalhos', run: () => arrangeShortcuts(deskArea()) },
					{ label: snap ? 'Desligar alinhar à grade' : 'Alinhar à grade', run: () => shortcutSnap.set(!snap) },
					{ label: 'Alinhar agora', run: () => alignShortcuts(deskArea()), disabled: snap },
					{ label: 'Restaurar atalhos padrão', run: restoreDefaultShortcuts },
					{ label: 'Papel de parede', run: () => openById('papel-de-parede') },
					{ label: 'Temas', run: () => openById('temas') },
					{ label: 'Configurar painel', run: () => openById('configuracoes') },
					{ label: 'Bloquear tela', run: lockScreen },
				])
			}}
		>
			{list.map((shortcut) => (
				<DesktopIcon key={shortcut.id} shortcut={shortcut} selection={selection} cell={cell} renaming={renamingId === shortcut.id} onRename={setRenamingId} onKeyDown={handleIconKey} />
			))}
			{box !== undefined && <div className="selection-box" style={{ left: Math.min(box.startX, box.endX), top: Math.min(box.startY, box.endY), width: Math.abs(box.endX - box.startX), height: Math.abs(box.endY - box.startY) }} />}
		</div>
	)
}
