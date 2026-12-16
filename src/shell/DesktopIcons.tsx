import { useMemo, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { ExternalLink } from 'lucide-react'
import { Drag, writable } from '@lotexiu/typescript'
import { useDrag, useReactive } from '@lotexiu/react'
import { openContextMenu } from '../core/context-menu'
import { openApp } from '../core/desk'
import { lockScreen } from '../core/lock'
import { arrangeShortcuts, ICON_CELL, moveShortcuts, placedShortcuts, removeShortcuts, restoreDefaultShortcuts, selectedShortcuts, settleShortcuts } from '../core/shortcuts'
import type { TShortcut } from '../core/shortcuts'
import { deskArea } from '../core/viewport'
import { APP_BY_ID } from '../apps/registry'
import { shortcutDialog } from '../core/shortcut-dialog'

const ICON_GAP = 6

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

function DesktopIcon({ shortcut, selection }: { shortcut: TShortcut; selection: ReadonlySet<string> }) {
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
	const Icon = app?.icon ?? ExternalLink
	const selected = selection.has(shortcut.id)
	return (
		<button
			{...root}
			ref={elementReference}
			type="button"
			className="desk-icon"
			data-selected={selected ? '' : undefined}
			style={{ translate: `${shortcut.x}px ${shortcut.y}px`, width: ICON_CELL.width, height: ICON_CELL.height - ICON_GAP }}
			title={`${shortcut.label} — duplo clique para abrir`}
			onKeyDown={drag.keydown}
			aria-pressed={selected}
			onPointerDownCapture={(event) => {
				if (event.ctrlKey || event.metaKey || event.shiftKey) selectedShortcuts.set(new Set(selected ? [...selection].filter((id) => id !== shortcut.id) : [...selection, shortcut.id]))
				else if (!selected) selectedShortcuts.set(new Set([shortcut.id]))
			}}
			onPointerUp={() => settleShortcuts(selectedShortcuts().has(shortcut.id) ? selectedShortcuts() : new Set([shortcut.id]), deskArea())}
			onDoubleClick={() => openShortcut(shortcut)}
			onClick={(event) => event.detail === 0 && openShortcut(shortcut)}
			onContextMenu={(event) => {
				const targets = selected ? selection : new Set([shortcut.id])
				openContextMenu(event, [
					{ label: 'Abrir', run: () => openShortcut(shortcut) },
					{ label: targets.size > 1 ? `Remover ${targets.size} atalhos` : 'Remover atalho', run: () => removeShortcuts(targets) },
				])
			}}
		>
			<Icon size={30} aria-hidden />
			<span>{shortcut.label}</span>
		</button>
	)
}

function touches(box: TSelectionBox, shortcut: TShortcut): boolean {
	const left = Math.min(box.startX, box.endX)
	const top = Math.min(box.startY, box.endY)
	const right = Math.max(box.startX, box.endX)
	const bottom = Math.max(box.startY, box.endY)
	return shortcut.x < right && shortcut.x + ICON_CELL.width > left && shortcut.y < bottom && shortcut.y + ICON_CELL.height > top
}

export function DesktopIcons() {
	const list = useReactive(placedShortcuts)
	const area = useReactive(deskArea)
	const selection = useReactive(selectedShortcuts)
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
		selectedShortcuts.set(new Set([...keptReference.current, ...list.filter((shortcut) => touches(next, shortcut)).map((shortcut) => shortcut.id)]))
	}

	const finishSelection = () => setBox(undefined)

	return (
		<div
			className="desk-surface"
			role="group"
			aria-label="Área de trabalho"
			style={{ left: area.x, top: area.y, width: area.width, height: area.height }}
			onPointerDown={startSelection}
			onPointerMove={extendSelection}
			onPointerUp={finishSelection}
			onPointerCancel={finishSelection}
			onKeyDown={(event) => {
				if (event.key === 'Delete' && selection.size > 0) removeShortcuts(selection)
			}}
			onContextMenu={(event) => {
				if (event.target !== event.currentTarget) return
				openContextMenu(event, [
					{ label: 'Novo atalho…', run: () => shortcutDialog.show() },
					{ label: 'Organizar atalhos', run: () => arrangeShortcuts(deskArea()) },
					{ label: 'Restaurar atalhos padrão', run: restoreDefaultShortcuts },
					{ label: 'Papel de parede', run: () => openById('papel-de-parede') },
					{ label: 'Temas', run: () => openById('temas') },
					{ label: 'Configurar painel', run: () => openById('configuracoes') },
					{ label: 'Bloquear tela', run: lockScreen },
				])
			}}
		>
			{list.map((shortcut) => (
				<DesktopIcon key={shortcut.id} shortcut={shortcut} selection={selection} />
			))}
			{box !== undefined && <div className="selection-box" style={{ left: Math.min(box.startX, box.endX), top: Math.min(box.startY, box.endY), width: Math.abs(box.endX - box.startX), height: Math.abs(box.endY - box.startY) }} />}
		</div>
	)
}
