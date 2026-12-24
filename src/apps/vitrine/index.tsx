import { useMemo } from 'react'
import { BookOpen, LayoutGrid, Search, X } from 'lucide-react'
import { useReactive } from '@lotexiu/react'
import { openLibraryPart } from '@lotexiu/atlas/apps/biblioteca/state'
import { openHelpTopic } from '@lotexiu/atlas/apps/help/state'
import { createVitrineFilter } from '@lotexiu/atlas/apps/vitrine/filter'
import { openApp } from '@lotexiu/atlas/core/desk'
import { CATEGORY_LABELS } from '@lotexiu/atlas/core/types'
import { AppIcon } from '../../ui/app-icon'
import { ComboboxView } from '../../ui/choice-controls'
import { GeneratedArt } from '../../ui/generated-art'

const FROM_NPM = import.meta.env.VITE_CHANNEL === 'npm'

function Vitrine() {
	const filter = useMemo(() => createVitrineFilter(), [])
	const query = useReactive(filter.query)
	const category = useReactive(filter.category)
	const part = useReactive(filter.part)
	const partSummary = useReactive(filter.partSummary)
	const categories = useReactive(filter.categories)
	const cards = useReactive(filter.cards)

	return (
		<div className="page">
			<div className="row">
				<div className="grow">
					<div className="row" style={{ gap: 10 }}>
						<h1>Atlas</h1>
						{!FROM_NPM && <span className="badge" data-tone="warning" title="Compilada no monorepo, com o estado mais recente das bibliotecas (workspace:*), antes de irem para o npm">versão dev</span>}
					</div>
					<p className="muted">Exemplos vivos de tudo o que as bibliotecas @lotexiu fazem. Abra, mexa, leia o código e a explicação.</p>
				</div>
				<button className="btn" onClick={() => openHelpTopic('inicio')}>Como usar</button>
			</div>
			<div className="vitrine-filter">
				<label className="search-field">
					<Search size={14} aria-hidden />
					<input className="field" type="search" placeholder="Buscar exemplos, bibliotecas, recursos…" value={query} onChange={(event) => filter.query.set(event.target.value)} aria-label="Buscar exemplos" />
				</label>
				<ComboboxView control={filter.picker} label="Filtrar por parte da biblioteca" />
			</div>
			<div className="row" role="group" aria-label="Categorias">
				{categories.map((entry) => <button key={entry.value} aria-pressed={category === entry.value} className="btn" data-size="small" data-kind={category === entry.value ? 'primary' : undefined} onClick={() => filter.category.set(entry.value)}>{entry.label}</button>)}
			</div>
			{part !== undefined && (
				<div className="card" role="status"><div className="row">
					<span className="grow"><strong className="mono">{part}</strong> <span className="muted small">{partSummary}</span></span>
					<button className="btn" data-size="small" onClick={() => openLibraryPart(part)}><BookOpen size={14} aria-hidden /> Ver na Biblioteca</button>
					<button className="btn" data-size="small" onClick={() => filter.choosePart(part)}><X size={14} aria-hidden /> Tirar filtro</button>
				</div></div>
			)}
			{cards.length === 0 ? (
				<div className="empty"><LayoutGrid size={28} aria-hidden /><p>Nenhum exemplo combina com esses filtros.</p><button className="btn" onClick={filter.clear}>Limpar filtros</button></div>
			) : (
				<div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))' }}>
					{cards.map(({ app, badges, hidden }) => (
						<article key={app.id} className="card">
							<GeneratedArt seed={app.id} />
							<div className="row" style={{ gap: 8 }}>
								<AppIcon name={app.icon} size={18} />
								<h2 className="grow">{app.title}</h2>
							</div>
							<p className="muted small">{app.summary}</p>
							<div className="row" style={{ gap: 4 }}>
								<span className="badge">{CATEGORY_LABELS[app.category]}</span>
								{badges.map((library) => <button key={library} type="button" className="badge mono" aria-pressed={library === part} title={`Mostrar só o que usa ${library}`} onClick={() => filter.choosePart(library)}>{library}</button>)}
								{hidden.length > 0 && <button type="button" className="badge" aria-label={`Mostrar mais ${hidden.length} partes usadas por ${app.title}`} title={hidden.join(', ')} onClick={() => filter.expand(app.id)}>+{hidden.length}</button>}
							</div>
							<div className="row">
								<button className="btn" data-kind="primary" data-size="small" onClick={() => openApp(app)}>Abrir</button>
								<button className="btn" data-size="small" onClick={() => openHelpTopic(app.helpTopic)}>Aprender</button>
							</div>
						</article>
					))}
				</div>
			)}
		</div>
	)
}

export { Vitrine }
