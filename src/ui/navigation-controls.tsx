import { useEffect, useRef } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import type { Menu, Pagination, Tabs } from '@lotexiu/typescript'
import { useLayer, useOutsidePointer, usePart, useReactive } from '@lotexiu/react'

function TabButton({ control, tabKey, label }: { control: Tabs<unknown, string>; tabKey: string; label: string }) {
	const tab = usePart(() => control.parts.tab(tabKey), [control, tabKey])
	const active = useReactive(control.navigation.active)
	const elementReference = useRef<HTMLButtonElement>(null)
	useEffect(() => {
		if (active === tabKey && elementReference.current?.parentElement?.contains(document.activeElement)) elementReference.current.focus()
	}, [active, tabKey])
	return (
		<button {...tab} ref={elementReference} className="tab" onClick={() => control.choose(tabKey)}>
			{label}
		</button>
	)
}

export function TabsView({ control, label, children }: { control: Tabs<unknown, string>; label: string; children?: (selected: string) => React.ReactNode }) {
	const list = usePart(() => control.parts.list(), [control])
	const entries = useReactive(control.collection.entries)
	const selected = useReactive(control.selected)
	const panel = usePart(() => (selected === undefined ? {} : control.parts.panel(selected)), [control, selected])
	return (
		<div style={{ display: 'grid', gap: 'var(--gap)', minHeight: 0 }}>
			<div {...list} className="tabs-list" aria-label={label} onKeyDown={control.keydown}>
				{entries.map((entry) => (
					<TabButton key={entry.key} control={control} tabKey={entry.key} label={entry.label} />
				))}
			</div>
			{children !== undefined && selected !== undefined && <div {...panel}>{children(selected)}</div>}
		</div>
	)
}

export function MenuEntry<TItem>({ control, itemKey, label, separated = false }: { control: Menu<TItem, string>; itemKey: string; label: string; separated?: boolean }) {
	const item = usePart(() => control.parts.item(itemKey), [control, itemKey])
	return (
		<>
			{separated && <div role="separator" className="menu-separator" />}
			<div {...item} className="option" style={{ opacity: item['aria-disabled'] === 'true' ? 0.45 : 1, whiteSpace: 'nowrap' }} onPointerEnter={() => control.hover(itemKey)} onClick={() => control.activate(itemKey)}>
				{label}
			</div>
		</>
	)
}

export function MenuView({ control, label }: { control: Menu<unknown, string>; label: string }) {
	const trigger = usePart(() => control.parts.trigger(), [control])
	const menu = usePart(() => control.parts.menu(), [control])
	const entries = useReactive(control.collection.entries)
	const open = useReactive(control.value)
	const rootReference = useRef<HTMLDivElement>(null)
	const listReference = useRef<HTMLDivElement>(null)
	useOutsidePointer([rootReference], control.interactOutside, open)
	useLayer(control, control.value)
	return (
		<div ref={rootReference} style={{ position: 'relative', display: 'inline-block' }}>
			<button type="button" {...trigger} className="btn" onClick={() => { control.toggle(); listReference.current?.focus() }} onKeyDown={(event) => { if (control.keydown(event)) listReference.current?.focus() }}>
				{label}
				<ChevronDown size={14} />
			</button>
			<div {...menu} ref={listReference} className="listbox" hidden={!open} style={{ position: 'absolute', zIndex: 20, top: 'calc(100% + 4px)', left: 0, minWidth: 180 }} onKeyDown={control.keydown}>
				{entries.map((entry) => (
					<MenuEntry key={entry.key} control={control} itemKey={entry.key} label={entry.label} />
				))}
			</div>
		</div>
	)
}

function PageButton({ control, page }: { control: Pagination; page: number }) {
	const part = usePart(() => control.parts.page(page), [control, page])
	return (
		<button type="button" {...part} className="btn" data-size="small" data-kind={part['aria-current'] === 'page' ? 'primary' : undefined} onClick={() => control.goTo(page)}>
			{page}
		</button>
	)
}

export function PaginationView({ control, label }: { control: Pagination; label: string }) {
	const items = useReactive(control.items)
	const previous = usePart(() => control.parts.previous(), [control])
	const next = usePart(() => control.parts.next(), [control])
	return (
		<nav aria-label={label} className="row" style={{ gap: 4 }}>
			<button type="button" {...previous} className="btn" data-size="small" aria-label="Página anterior" onClick={control.previous}><ChevronLeft size={14} /></button>
			{items.map((item) => (item.type === 'page' ? <PageButton key={item.page} control={control} page={item.page} /> : <span key={item.position} className="muted">…</span>))}
			<button type="button" {...next} className="btn" data-size="small" aria-label="Próxima página" onClick={control.next}><ChevronRight size={14} /></button>
		</nav>
	)
}
