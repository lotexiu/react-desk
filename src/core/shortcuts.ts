import { signal } from '@lotexiu/typescript'
import { notify } from './notifications'
import { persistedSignal } from './persisted'

export type TShortcut = {
	readonly id: string
	readonly label: string
	readonly appId?: string
	readonly url?: string
	readonly x: number
	readonly y: number
}

export const ICON_CELL = { width: 92, height: 92, margin: 14 } as const

const DEFAULT_APP_IDS = ['vitrine', 'monitor', 'temas', 'papel-de-parede', 'equalizador', 'navegador', 'criador', 'janelas', 'configuracoes', 'feedback', 'ajuda']

export const DEFAULT_LABELS: Readonly<Record<string, string>> = {
	vitrine: 'Vitrine',
	monitor: 'Monitor de recursos',
	temas: 'Temas',
	'papel-de-parede': 'Papel de parede',
	equalizador: 'Equalizador',
	navegador: 'Navegador',
	criador: 'Criador de apps',
	janelas: 'Janelas',
	configuracoes: 'Configurações',
	feedback: 'Enviar feedback',
	ajuda: 'Ajuda',
}

function gridPosition(index: number, areaHeight: number): { x: number; y: number } {
	const rows = Math.max(1, Math.floor((areaHeight - ICON_CELL.margin) / ICON_CELL.height))
	return { x: ICON_CELL.margin + Math.floor(index / rows) * ICON_CELL.width, y: ICON_CELL.margin + (index % rows) * ICON_CELL.height }
}

function defaultShortcuts(): readonly TShortcut[] {
	return DEFAULT_APP_IDS.map((appId, index) => ({ id: appId, appId, label: DEFAULT_LABELS[appId], ...gridPosition(index, window.innerHeight - ICON_CELL.height) }))
}

const isShortcutList = (stored: unknown): boolean => Array.isArray(stored) && stored.every((entry) => typeof entry?.id === 'string' && typeof entry?.label === 'string' && typeof entry?.x === 'number' && typeof entry?.y === 'number')

export const shortcuts = persistedSignal<readonly TShortcut[]>('atlas.shortcuts', defaultShortcuts(), isShortcutList)

export const selectedShortcuts = signal<ReadonlySet<string>>(new Set())

export function moveShortcuts(ids: ReadonlySet<string>, deltaX: number, deltaY: number, area: { width: number; height: number }): void {
	if (deltaX === 0 && deltaY === 0) return
	const clamp = (value: number, maximum: number) => Math.min(Math.max(0, value), Math.max(0, maximum))
	shortcuts.update((list) => list.map((shortcut) => (ids.has(shortcut.id) ? { ...shortcut, x: clamp(shortcut.x + deltaX, area.width - ICON_CELL.width), y: clamp(shortcut.y + deltaY, area.height - ICON_CELL.height) } : shortcut)))
}

export function firstFreeCell(area: { height: number }): { x: number; y: number } {
	const taken = shortcuts()
	for (let index = 0; ; index += 1) {
		const cell = gridPosition(index, area.height)
		const occupied = taken.some((shortcut) => Math.abs(shortcut.x - cell.x) < ICON_CELL.width / 2 && Math.abs(shortcut.y - cell.y) < ICON_CELL.height / 2)
		if (!occupied) return cell
	}
}

export function addShortcut(shortcut: Omit<TShortcut, 'id' | 'x' | 'y'>, area: { height: number }): void {
	const id = `${shortcut.appId ?? 'link'}-${Date.now()}`
	shortcuts.update((list) => [...list, { ...shortcut, id, ...firstFreeCell(area) }])
	notify('Atalho criado', `${shortcut.label} está na área de trabalho.`)
}

export function removeShortcuts(ids: ReadonlySet<string>): void {
	shortcuts.update((list) => list.filter((shortcut) => !ids.has(shortcut.id)))
	selectedShortcuts.set(new Set())
}

export function arrangeShortcuts(area: { height: number }): void {
	shortcuts.update((list) => list.map((shortcut, index) => ({ ...shortcut, ...gridPosition(index, area.height) })))
}

export function restoreDefaultShortcuts(): void {
	shortcuts.set(defaultShortcuts())
}
