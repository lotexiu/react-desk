import { useEffect, useMemo, useRef } from 'react'
import { Play, Search, Square, Undo2 } from 'lucide-react'
import { useReactive } from '@lotexiu/react'
import { createLibraryPage, currentPart } from '@lotexiu/atlas/apps/biblioteca/state'
import type { TLibraryPage } from '@lotexiu/atlas/apps/biblioteca/state'
import { openApp } from '@lotexiu/atlas/core/desk'
import { AppIcon } from '../../ui/app-icon'
import { CodeEditor } from '../criador/code-editor'

function PartList({ page }: { page: TLibraryPage }) {
	const query = useReactive(page.query)
	const groups = useReactive(page.groups)
	const { name: current } = useReactive(page.part)
	return (
		<aside className="library-list">
			<label className="search-field">
				<Search size={14} aria-hidden />
				<input className="field" type="search" placeholder="Buscar parte" aria-label="Buscar parte da biblioteca" value={query} onChange={(event) => page.query.set(event.target.value)} />
			</label>
			{groups.map((group) => (
				<section key={group.name} aria-label={group.name}>
					<h3>{group.name}</h3>
					{group.parts.map((part) => <button key={part.name} type="button" className="tab mono" aria-current={part.name === current} title={part.summary} onClick={() => currentPart.set(part.name)}>{part.name}</button>)}
				</section>
			))}
			{groups.length === 0 && <p className="muted small">Nenhuma parte com esse nome.</p>}
		</aside>
	)
}

function PartExample({ page }: { page: TLibraryPage }) {
	const code = useReactive(page.code)
	const segments = useReactive(page.segments)
	const lines = useReactive(page.lines)
	const running = useReactive(page.running)
	const edited = useReactive(page.isEdited)
	return (
		<div className="library-example" onKeyDown={(event) => page.keydown(event.nativeEvent)}>
			<div className="row">
				<h2 className="grow">Exemplo</h2>
				{edited && <button type="button" className="btn" data-size="small" onClick={page.restore}><Undo2 size={14} aria-hidden /> Voltar ao original</button>}
				{running
					? <button type="button" className="btn" data-size="small" onClick={page.stop}><Square size={14} aria-hidden /> Parar</button>
					: <button type="button" className="btn" data-kind="primary" data-size="small" title="Ctrl + Enter" onClick={page.run}><Play size={14} aria-hidden /> Rodar</button>}
			</div>
			<CodeEditor label="Código do exemplo" value={code} segments={segments} onChange={page.edit} />
			<pre className="code library-output" role="log" aria-label="Resultado do exemplo">
				{lines.map((line, index) => <div key={index} data-kind={line.kind}>{line.text}</div>)}
			</pre>
		</div>
	)
}

export function LibraryBook() {
	const page = useMemo(() => createLibraryPage(), [])
	const part = useReactive(page.part)
	const usedBy = useReactive(page.usedBy)
	const rootReference = useRef<HTMLDivElement>(null)
	useEffect(() => page.start(rootReference.current!), [page])
	return (
		<div ref={rootReference} className="library">
			<PartList page={page} />
			<article className="page library-part" key={part.name}>
				<div className="row">
					<h1 className="mono">{part.name}</h1>
					<span className="badge mono">{part.package}</span>
					<span className="badge">{part.group}</span>
				</div>
				<p>{part.summary}</p>
				<div className="row">
					<span className="muted small">Onde ver em uso:</span>
					{part.usedByDesk && <span className="badge">a própria mesa</span>}
					{usedBy.map((app) => <button key={app.id} type="button" className="btn" data-size="small" onClick={() => openApp(app)}><AppIcon name={app.icon} size={14} /> {app.title}</button>)}
					{!part.usedByDesk && usedBy.length === 0 && <span className="muted small">só no exemplo abaixo</span>}
				</div>
				{part.hasExample ? <PartExample page={page} /> : <p className="muted small">Esta parte precisa da tela para fazer sentido. Abra um dos apps acima para vê-la funcionando.</p>}
			</article>
		</div>
	)
}
