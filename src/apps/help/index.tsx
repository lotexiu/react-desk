import { useMemo, useState } from 'react'
import { ArrowLeft, Search } from 'lucide-react'
import { StringUtils } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { openApp } from '@lotexiu/atlas/core/desk'
import { APP_BY_ID } from '@lotexiu/atlas/apps/registry'
import { currentHelpTopic } from '@lotexiu/atlas/apps/help/state'
import { KeysGuide } from '../../ui/keys-guide'
import { HELP_BY_ID, HELP_TOPICS } from '../../framework'

function Help() {
	const topicId = useReactive(currentHelpTopic)
	const [query, setQuery] = useState('')
	const [history, setHistory] = useState<string[]>([])
	const topic = HELP_BY_ID.get(topicId) ?? HELP_TOPICS[0]
	const normalized = StringUtils.noAccent(query).toLowerCase()
	const visible = useMemo(
		() => HELP_TOPICS.filter((entry) => normalized === '' || StringUtils.noAccent(`${entry.title} ${entry.summary} ${entry.sections.flatMap((section) => section.paragraphs).join(' ')}`).toLowerCase().includes(normalized)),
		[normalized]
	)
	const groups = [...new Set(visible.map((entry) => entry.group))]
	const go = (id: string) => {
		setHistory([...history, topicId])
		currentHelpTopic.set(id)
	}
	const demo = topic.demo === undefined ? undefined : APP_BY_ID.get(topic.demo)

	return (
		<div style={{ display: 'grid', gridTemplateColumns: 'minmax(170px, 230px) 1fr', height: '100%' }}>
			<aside style={{ borderRight: 'var(--border-width) solid var(--outline)', overflow: 'auto', padding: 'var(--gap)' }}>
				<label className="row" style={{ position: 'relative', marginBottom: 'var(--gap)' }}>
					<Search size={14} aria-hidden style={{ position: 'absolute', left: 10, color: 'var(--muted)' }} />
					<input className="field" style={{ paddingLeft: 30 }} type="search" placeholder="Buscar na ajuda" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Buscar na ajuda" />
				</label>
				{groups.map((group) => (
					<div key={group} style={{ marginBottom: 'var(--gap)' }}>
						<h3>{group}</h3>
						{visible.filter((entry) => entry.group === group).map((entry) => (
							<button key={entry.id} className="tab" style={{ display: 'block', width: '100%', textAlign: 'left', color: entry.id === topic.id ? 'var(--text)' : 'var(--muted)', borderBottom: 0, borderLeft: `2px solid ${entry.id === topic.id ? 'var(--accent)' : 'transparent'}` }} onClick={() => go(entry.id)}>{entry.title}</button>
						))}
					</div>
				))}
				{visible.length === 0 && <p className="muted small">Nenhum assunto encontrado.</p>}
			</aside>
			<article className="page" style={{ overflow: 'auto' }}>
				<div className="row">
					<button className="btn" data-icon aria-label="Voltar" disabled={history.length === 0} onClick={() => { const previous = history.at(-1); if (previous !== undefined) { setHistory(history.slice(0, -1)); currentHelpTopic.set(previous) } }}><ArrowLeft size={14} aria-hidden /></button>
					<h1 className="grow">{topic.title}</h1>
					{demo !== undefined && <button className="btn" data-kind="primary" onClick={() => openApp(demo)}>Abrir exemplo</button>}
				</div>
				<p className="muted">{topic.summary}</p>
				{topic.panel === 'keys' && <KeysGuide />}
				{topic.sections.map((section, index) => (
					<section key={index} className="grid" style={{ gap: 8 }}>
						{section.heading !== undefined && <h2>{section.heading}</h2>}
						{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
						{section.code !== undefined && <pre className="code">{section.code}</pre>}
					</section>
				))}
				<div className="row"><span className="muted small">Veja também:</span>{topic.related.map((id) => <button key={id} className="help-link" onClick={() => go(id)}>{HELP_BY_ID.get(id)?.title ?? id}</button>)}</div>
			</article>
		</div>
	)
}

export { Help }
