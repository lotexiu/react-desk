import { useEffect, useState } from 'react'
import { Download, ExternalLink, RotateCw } from 'lucide-react'
import { useReactive } from '@lotexiu/react'
import { opensInside } from '@lotexiu/atlas/apps/navegador/address'
import type { TPageProps } from '@lotexiu/atlas/apps/navegador/pages/types'
import type { TFoundPage } from '@lotexiu/atlas/apps/navegador/providers'
import { createSearch, keepPicture } from '@lotexiu/atlas/apps/navegador/search'
import type { TDeskResult, TSearch } from '@lotexiu/atlas/apps/navegador/search'
import { HELP_TOPICS } from '../../../framework'
import { AppIcon } from '../../../ui/app-icon'
import { TabsView } from '../../../ui/navigation-controls'

const CHIPS_SHOWN = 4

type TGo = TPageProps['go']

function ResultLink({ page, go, children }: { page: TFoundPage; go: TGo; children: React.ReactNode }) {
	return (
		<a
			className="help-link"
			href={page.address}
			target="_blank"
			rel="noopener noreferrer"
			onClick={(event) => {
				if (!opensInside(page.address)) return
				event.preventDefault()
				go(page.address)
			}}
		>
			{children}
		</a>
	)
}

function Gallery({ pages, go }: { pages: readonly TFoundPage[]; go: TGo }) {
	return (
		<div className="browser-gallery">
			{pages.map((page) => (
				<figure key={page.address}>
					<ResultLink page={page} go={go}><img src={page.picture} alt={page.title} loading="lazy" referrerPolicy="no-referrer" /></ResultLink>
					<figcaption><span className="small" title={page.title}>{page.title}</span><span className="muted small" title={page.summary}>{page.summary} · {page.detail}</span></figcaption>
					<button type="button" className="btn" data-size="small" onClick={() => void keepPicture(page)}><Download size={14} aria-hidden /> Guardar</button>
				</figure>
			))}
		</div>
	)
}

function PageList({ pages, go }: { pages: readonly TFoundPage[]; go: TGo }) {
	return pages.map((page) => (
		<article key={page.address} className="browser-result">
			{page.picture !== undefined && <img src={page.picture} alt="" loading="lazy" referrerPolicy="no-referrer" />}
			<div>
				<ResultLink page={page} go={go}>{page.title}</ResultLink>
				<p className="small">{page.summary}</p>
				{page.detail !== undefined && <span className="muted small">{page.detail}</span>}
			</div>
		</article>
	))
}

function DeskList({ results }: { results: readonly TDeskResult[] }) {
	return results.map((result) => (
		<article key={result.id} className="browser-result">
			<AppIcon name={result.icon} size={22} />
			<div>
				<button type="button" className="help-link" onClick={result.open}>{result.title}</button>
				<p className="muted small">{result.summary}</p>
			</div>
		</article>
	))
}

function Answers({ search, go }: { search: TSearch; go: TGo }) {
	const status = useReactive(search.found.status)
	const pages = useReactive(search.found.data) ?? []
	if (status === 'failed') {
		return (
			<div className="card" role="alert">
				<p className="small">O serviço {search.provider} não respondeu. Pode ser a conexão ou o limite de buscas por minuto.</p>
				<div className="row"><button type="button" className="btn" onClick={() => search.found.reload()}><RotateCw size={16} aria-hidden /> Tentar de novo</button></div>
			</div>
		)
	}
	if (status !== 'ready') return <p className="muted small" role="status">Buscando em {search.provider}…</p>
	if (pages.length === 0) return <p className="empty">{search.provider} não achou nada para “{search.query}”.</p>
	return search.section === 'imagens' ? <Gallery pages={pages} go={go} /> : <PageList pages={pages} go={go} />
}

function DeskChips({ results }: { results: readonly TDeskResult[] }) {
	return results.slice(0, CHIPS_SHOWN).map((result) => (
		<button key={result.id} type="button" className="btn browser-search-chip" data-size="small" title={result.summary} onClick={result.open}><AppIcon name={result.icon} size={14} /> <span>{result.title}</span></button>
	))
}

export function SearchPage({ address, go }: TPageProps) {
	const [search] = useState(() => createSearch(address, go, HELP_TOPICS))
	const here = useReactive(search.here)
	useEffect(() => search.start(), [search])
	const { section, query, outside, provider } = search
	return (
		<div className="browser-search" data-section={section}>
			<TabsView control={search.sections} label="Onde buscar" />
			<div className="browser-search-line">
				<span className="muted small">{section === 'mesa' ? `${here.length} resultados nesta mesa para “${query}”` : `${provider ?? 'Bing'} · “${query}”`}</span>
				{section === 'web' && <DeskChips results={here} />}
				{section !== 'mesa' && <a className="btn" data-size="small" href={outside} target="_blank" rel="noopener noreferrer"><ExternalLink size={14} aria-hidden /> Abrir em outra aba</a>}
			</div>
			{section === 'web' && <iframe className="browser-frame" src={outside} title={`Bing: ${query}`} sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer" />}
			{provider !== undefined && <Answers search={search} go={go} />}
			{section === 'mesa' && (here.length === 0 ? <p className="empty">Nenhum app ou assunto da ajuda combina com “{query}”.</p> : <DeskList results={here} />)}
		</div>
	)
}
