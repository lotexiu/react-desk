import { useEffect, useMemo, useState } from 'react'
import type { ComponentType } from 'react'
import { ArrowLeft, ArrowRight, House, Plus, RotateCw, X } from 'lucide-react'
import { computed, IdUtils, signal, Tabs, TextField, ValueHistory } from '@lotexiu/typescript'
import { useReactive, useTracked } from '@lotexiu/react'
import { TabsView } from '../../ui/navigation-controls'
import { TextFieldView } from '../../ui/text-controls'
import { HOME_ADDRESS, normalizeAddress, parseAddress } from './address'
import { HomePage } from './pages/home'
import { InputsPage } from './pages/inputs'
import { ExternalPage } from './pages/external'
import { NotFoundPage } from './pages/missing'
import { SearchPage } from './pages/search'
import { ShopPage } from './pages/shop'
import { TravelPage } from './pages/travel'
import type { TPageProps } from './pages/types'

const PAGES: Readonly<Record<string, { readonly title: string; readonly view: ComponentType<TPageProps> }>> = {
	inicio: { title: 'Início', view: HomePage },
	busca: { title: 'Busca', view: SearchPage },
	loja: { title: 'Loja', view: ShopPage },
	entradas: { title: 'Entradas', view: InputsPage },
	viagem: { title: 'Viagem', view: TravelPage },
	externo: { title: 'Site externo', view: ExternalPage },
}

const MISSING_PAGE = { title: 'Não encontrado', view: NotFoundPage }
const MAXIMUM_TABS = 5

type TTab = { readonly id: string; readonly history: ValueHistory<string> }

const pageOf = (address: string) => PAGES[parseAddress(address).host] ?? MISSING_PAGE

function createTab(): TTab {
	const history = new ValueHistory<string>()
	history.add(HOME_ADDRESS)
	return { id: IdUtils.short(), history }
}

export function BrowserLab() {
	const tabs = useMemo(() => signal<readonly TTab[]>([createTab()]), [])
	const activeTab = useMemo(() => signal<string | undefined>(undefined), [])
	const strip = useMemo(
		() =>
			new Tabs<{ value: string; label: string }, string>({
				items: computed(() => tabs().map((tab) => ({ value: tab.id, label: pageOf(tab.history.current()?.value ?? HOME_ADDRESS).title }))),
				value: activeTab,
			}),
		[tabs, activeTab],
	)
	const open = useReactive(tabs)
	const selected = useReactive(strip.selected)
	const tab = open.find((candidate) => candidate.id === selected) ?? open[0]
	const address = useTracked(() => tab.history.current()?.value ?? HOME_ADDRESS, [tab])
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
		const created = createTab()
		tabs.set([...open, created])
		activeTab.set(created.id)
	}

	const closeTab = () => {
		const position = open.indexOf(tab)
		const remaining = open.filter((candidate) => candidate !== tab)
		tabs.set(remaining)
		activeTab.set(remaining[Math.max(0, position - 1)].id)
	}

	const { view: Page } = pageOf(address)

	return (
		<div className="page">
			<TabsView control={strip} label="Abas do navegador">
				{() => (
					<div className="grid">
					<div className="row" style={{ flexWrap: 'nowrap' }}>
						<button type="button" className="btn" data-size="small" aria-label="Voltar" disabled={!canGoBack} onClick={() => tab.history.undo()}><ArrowLeft size={16} aria-hidden /></button>
						<button type="button" className="btn" data-size="small" aria-label="Avançar" disabled={!canGoForward} onClick={() => tab.history.redo()}><ArrowRight size={16} aria-hidden /></button>
						<button type="button" className="btn" data-size="small" aria-label="Recarregar" onClick={() => setReloads((count) => count + 1)}><RotateCw size={16} aria-hidden /></button>
						<button type="button" className="btn" data-size="small" aria-label="Página inicial" onClick={() => go(HOME_ADDRESS)}><House size={16} aria-hidden /></button>
						<form
							className="grow"
							onSubmit={(event) => {
								event.preventDefault()
								go(typed)
							}}
						>
							<TextFieldView control={addressField} label="Endereço" />
						</form>
						<button type="button" className="btn" data-size="small" aria-label="Nova aba" disabled={open.length >= MAXIMUM_TABS} onClick={openTab}><Plus size={16} aria-hidden /></button>
						<button type="button" className="btn" data-size="small" aria-label="Fechar aba" disabled={open.length <= 1} onClick={closeTab}><X size={16} aria-hidden /></button>
					</div>
						<Page key={`${tab.id} ${address} ${reloads}`} address={address} query={parseAddress(address).query} go={go} />
					</div>
				)}
			</TabsView>
		</div>
	)
}
