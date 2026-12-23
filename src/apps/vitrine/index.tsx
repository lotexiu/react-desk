import { useMemo, useState } from 'react'
import { LayoutGrid, Search } from 'lucide-react'
import { StringUtils } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { openApp } from '@lotexiu/atlas/core/desk'
import { CATEGORY_LABELS } from '@lotexiu/atlas/core/types'
import type { TAppCategory, TAppDefinition } from '@lotexiu/atlas/core/types'
import { GeneratedArt } from '../../ui/generated-art'
import { appList } from '@lotexiu/atlas/apps/registry'
import { openHelpTopic } from '@lotexiu/atlas/apps/help/state'
import { AppIcon } from '../../ui/app-icon'

const ALL = 'todos'
const FROM_NPM = import.meta.env.VITE_CHANNEL === 'npm'

function matches(app: TAppDefinition, query: string): boolean {
	if (query === '') return true
	const haystack = StringUtils.noAccent(`${app.title} ${app.summary} ${app.libraries.join(' ')} ${CATEGORY_LABELS[app.category]}`).toLowerCase()
	return StringUtils.noAccent(query).toLowerCase().split(' ').every((word) => haystack.includes(word))
}

function Vitrine() {
	const [query, setQuery] = useState('')
	const [category, setCategory] = useState<TAppCategory | typeof ALL>(ALL)
	const apps = useReactive(appList)
	const categories = useMemo(() => [...new Set(apps.map((app) => app.category))], [apps])
	const visible = apps.filter((app) => app.id !== 'vitrine' && (category === ALL || app.category === category) && matches(app, query))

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
			<div className="row">
				<label className="row grow" style={{ position: 'relative' }}>
					<Search size={16} aria-hidden style={{ position: 'absolute', left: 10, color: 'var(--muted)' }} />
					<input className="field" style={{ paddingLeft: 34 }} type="search" placeholder="Buscar exemplos, bibliotecas, recursos…" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Buscar exemplos" />
				</label>
				<div className="row" role="tablist" aria-label="Categorias">
					{[ALL, ...categories].map((entry) => (
						<button key={entry} role="tab" aria-selected={category === entry} className="btn" data-size="small" data-kind={category === entry ? 'primary' : undefined} onClick={() => setCategory(entry as TAppCategory | typeof ALL)}>
							{entry === ALL ? 'Todos' : CATEGORY_LABELS[entry as TAppCategory]}
						</button>
					))}
				</div>
			</div>
			{visible.length === 0 ? (
				<div className="empty"><LayoutGrid size={28} aria-hidden /><p>Nada encontrado para “{query}”.</p></div>
			) : (
				<div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))' }}>
					{visible.map((app) => {
						return (
							<article key={app.id} className="card">
								<GeneratedArt seed={app.id} />
								<div className="row" style={{ gap: 8 }}>
									<AppIcon name={app.icon} size={18} />
									<h2 className="grow">{app.title}</h2>
								</div>
								<p className="muted small">{app.summary}</p>
								<div className="row" style={{ gap: 4 }}>
									<span className="badge">{CATEGORY_LABELS[app.category]}</span>
									{app.libraries.slice(0, 3).map((library) => <span key={library} className="badge mono">{library}</span>)}
								</div>
								<div className="row">
									<button className="btn" data-kind="primary" data-size="small" onClick={() => openApp(app)}>Abrir</button>
									<button className="btn" data-size="small" onClick={() => openHelpTopic(app.helpTopic)}>Aprender</button>
								</div>
							</article>
						)
					})}
				</div>
			)}
		</div>
	)
}

export { Vitrine }
