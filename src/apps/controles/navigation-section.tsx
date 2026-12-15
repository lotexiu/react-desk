import { useMemo, useState } from 'react'
import { Menu, Pagination, Tabs } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { MenuView, PaginationView, TabsView } from '../../ui/navigation-controls'
import { PartsInspector } from '../../ui/parts-inspector'
import { Showcase } from './Showcase'

const TOTAL_ITEMS = 237
const PAGE_SIZE = 10

export function NavigationSection() {
	const sections = useMemo(() => new Tabs<unknown, string>({ items: [{ value: 'summary', label: 'Resumo' }, { value: 'details', label: 'Detalhes' }, { value: 'history', label: 'Histórico' }] }), [])
	const [lastAction, setLastAction] = useState('nenhuma')
	const actions = useMemo(
		() => new Menu<unknown, string>({
			items: [{ value: 'copy', label: 'Copiar' }, { value: 'paste', label: 'Colar' }, { value: 'delete', label: 'Excluir', disabled: true }, { value: 'rename', label: 'Renomear' }],
			onAction: (action) => setLastAction(action),
		}),
		[]
	)
	const pages = useMemo(() => new Pagination({ total: TOTAL_ITEMS, pageSize: PAGE_SIZE, siblings: 1, boundaries: 1 }), [])
	const page = useReactive(pages.value)
	const selected = useReactive(sections.selected)
	return (
		<div className="grid">
			<Showcase title="Tabs" summary="Setas movem entre abas; o painel ligado à aba selecionada recebe aria-labelledby." inspector={<PartsInspector title={`aba: ${selected}`} value={sections.value} parts={{ list: sections.parts.list }} />}>
				<TabsView control={sections} label="Seções">
					{(key) => <p className="muted">Conteúdo da aba <span className="mono">{key}</span>.</p>}
				</TabsView>
			</Showcase>
			<Showcase title="Menu" summary="Itens desabilitados são pulados pelo teclado. Última ação:" inspector={<PartsInspector title={`última ação: ${lastAction}`} value={actions.value} parts={{ trigger: actions.parts.trigger, menu: actions.parts.menu }} />}>
				<div><MenuView control={actions} label="Ações" /></div>
				<span className="badge">{lastAction}</span>
			</Showcase>
			<Showcase title="Pagination" summary={`${TOTAL_ITEMS} itens em páginas de ${PAGE_SIZE}; as reticências aparecem sozinhas.`} inspector={<PartsInspector title={`página ${page}`} value={pages.value} parts={{ next: pages.parts.next, previous: pages.parts.previous }} />}>
				<PaginationView control={pages} label="Páginas" />
				<span className="small muted">itens {pages.start() + 1} a {Math.min(pages.end(), TOTAL_ITEMS)}</span>
			</Showcase>
		</div>
	)
}
