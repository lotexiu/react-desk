import { useEffect, useMemo, useState } from 'react'
import type { ComponentType } from 'react'
import { ArrowLeft, ArrowRight, FileQuestion, Globe, House, Keyboard, Lock, Plane, Plus, RotateCw, Search, ShoppingBag, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { computed, IdUtils, signal, Tabs, TextField, ValueHistory } from '@lotexiu/typescript'
import { usePart, useReactive, useTracked } from '@lotexiu/react'
import { TextFieldView } from '../../ui/text-controls'
import { HOME_ADDRESS, normalizeAddress, parseAddress } from '@lotexiu/atlas/apps/navegador/address'
import { HomePage } from './pages/home'
import { InputsPage } from './pages/inputs'
import { ExternalPage } from './pages/external'
import { NotFoundPage } from './pages/missing'
import { SearchPage } from './pages/search'
import { ShopPage } from './pages/shop'
import { TravelPage } from './pages/travel'
import type { TPageProps } from '@lotexiu/atlas/apps/navegador/pages/types'

type TPage = { readonly title: string; readonly icon: LucideIcon; readonly view: ComponentType<TPageProps> }

const PAGES: Readonly<Record<string, TPage>> = {
	inicio: { title: 'Nova aba', icon: House, view: HomePage },
	busca: { title: 'Busca', icon: Search, view: SearchPage },
	loja: { title: 'Loja Fictícia', icon: ShoppingBag, view: ShopPage },
	entradas: { title: 'Visor de entradas', icon: Keyboard, view: InputsPage },
	viagem: { title: 'Horários de viagem', icon: Plane, view: TravelPage },
	externo: { title: 'Site externo', icon: Globe, view: ExternalPage },
}

const MISSING_PAGE: TPage = { title: 'Não encontrado', icon: FileQuestion, view: NotFoundPage }
const MAXIMUM_TABS = 8
const MIDDLE_BUTTON = 1

type TTab = { readonly id: string; readonly history: ValueHistory<string> }

const pageOf = (address: string) => PAGES[parseAddress(address).host] ?? MISSING_PAGE

const addressOf = (tab: TTab) => tab.history.current()?.value ?? HOME_ADDRESS

function createTab(): TTab {
	const history = new ValueHistory<string>()
	history.add(HOME_ADDRESS)
	return { id: IdUtils.short(), history }
}

function BrowserTab({ control, tab, closable, onClose }: { control: Tabs<unknown, string>; tab: TTab; closable: boolean; onClose: () => void }) {
	const part = usePart(() => control.parts.tab(tab.id), [control, tab.id])
	const address = useTracked(() => addressOf(tab), [tab])
	const { title, icon: Icon } = pageOf(address)
	return (
		<div className="browser-tab" data-selected={part['aria-selected'] === 'true' ? '' : undefined} title={title}>
			<button
				{...part}
				type="button"
				className="browser-tab-button"
				onClick={() => control.choose(tab.id)}
				onAuxClick={(event) => {
					if (event.button === MIDDLE_BUTTON && closable) onClose()
				}}
			>
				<Icon size={14} aria-hidden />
				<span>{title}</span>
			</button>
			{closable && (
				<button type="button" className="browser-tab-close" tabIndex={-1} aria-label={`Fechar ${title}`} onClick={onClose}>
					<X size={12} aria-hidden />
				</button>
			)}
		</div>
	)
}

export function BrowserLab() {
	const tabs = useMemo(() => signal<readonly TTab[]>([createTab()]), [])
	const activeTab = useMemo(() => signal<string | undefined>(undefined), [])
	const strip = useMemo(
		() =>
			new Tabs<{ value: string; label: string }, string>({
				items: computed(() => tabs().map((tab) => ({ value: tab.id, label: pageOf(addressOf(tab)).title }))),
				value: activeTab,
			}),
		[tabs, activeTab],
	)
	const list = usePart(() => strip.parts.list(), [strip])
	const open = useReactive(tabs)
	const selected = useReactive(strip.selected)
	const tab = open.find((candidate) => candidate.id === selected) ?? open[0]
	const panel = usePart(() => strip.parts.panel(tab.id), [strip, tab.id])
	const address = useTracked(() => addressOf(tab), [tab])
	const canGoBack = useTracked(() => tab.history.index() > 0, [tab])
	const canGoForward = useTracked(() => tab.history.canRedo(), [tab])
	const addressField = useMemo(() => new TextField<unknown>({}), [])
	const typed = useReactive(addressField.value)
	const [reloads, setReloads] = useState(0)

	useEffect(() => {
		addressField.input(address)
	}, [addressField, address])

	const go = (next: string) => {
		const target = normalizeAddress(next)
		if (target !== address) tab.history.add(target)
	}

	const openTab = () => {
		if (open.length >= MAXIMUM_TABS) return
		const created = createTab()
		tabs.set([...open, created])
		activeTab.set(created.id)
	}

	const closeTab = (closing: TTab) => {
		if (open.length <= 1) return
		const position = open.indexOf(closing)
		const remaining = open.filter((candidate) => candidate !== closing)
		tabs.set(remaining)
		if (closing === tab) activeTab.set(remaining[Math.max(0, position - 1)].id)
	}

	const { view: Page } = pageOf(address)
	const secure = address.startsWith('https://') || address.startsWith('atlas://')

	return (
		<div
			className="browser"
			onKeyDown={(event) => {
				if (!event.ctrlKey) return
				if (event.key === 't') openTab()
				else if (event.key === 'w') closeTab(tab)
				else return
				event.preventDefault()
			}}
		>
			<div className="browser-strip">
				<div {...list} className="browser-tabs" aria-label="Abas do navegador" onKeyDown={strip.keydown}>
					{open.map((candidate) => (
						<BrowserTab key={candidate.id} control={strip} tab={candidate} closable={open.length > 1} onClose={() => closeTab(candidate)} />
					))}
				</div>
				<button type="button" className="btn browser-new-tab" data-icon data-size="small" aria-label="Nova aba" title="Nova aba (Ctrl+T)" disabled={open.length >= MAXIMUM_TABS} onClick={openTab}>
					<Plus size={16} aria-hidden />
				</button>
			</div>
			<div className="browser-toolbar">
				<button type="button" className="btn" data-icon data-size="small" aria-label="Voltar" disabled={!canGoBack} onClick={() => tab.history.undo()}><ArrowLeft size={16} aria-hidden /></button>
				<button type="button" className="btn" data-icon data-size="small" aria-label="Avançar" disabled={!canGoForward} onClick={() => tab.history.redo()}><ArrowRight size={16} aria-hidden /></button>
				<button type="button" className="btn" data-icon data-size="small" aria-label="Recarregar" onClick={() => setReloads((count) => count + 1)}><RotateCw size={16} aria-hidden /></button>
				<form
					className="browser-omnibox"
					onSubmit={(event) => {
						event.preventDefault()
						go(typed)
					}}
				>
					{secure ? <Lock size={14} aria-hidden /> : <Globe size={14} aria-hidden />}
					<TextFieldView control={addressField} label="Endereço" placeholder="Pesquise ou digite um endereço" />
				</form>
				<button type="button" className="btn" data-icon data-size="small" aria-label="Página inicial" onClick={() => go(HOME_ADDRESS)}><House size={16} aria-hidden /></button>
			</div>
			<div {...panel} className="browser-viewport">
				<div className="page">
					<Page key={`${tab.id} ${address} ${reloads}`} address={address} query={parseAddress(address).query} go={go} />
				</div>
			</div>
		</div>
	)
}
