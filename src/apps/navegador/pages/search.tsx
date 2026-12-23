import { StringUtils } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { openApp } from '@lotexiu/atlas/core/desk'
import { HELP_TOPICS } from '../../../framework'
import { appList } from '@lotexiu/atlas/apps/registry'
import type { TPageProps } from '@lotexiu/atlas/apps/navegador/pages/types'
import { AppIcon } from '../../../ui/app-icon'

const simplify = (text: string) => StringUtils.noAccent(text).toLocaleLowerCase()

export function SearchPage({ query }: TPageProps) {
	const wanted = simplify(query)
	const matches = (...texts: readonly string[]) => simplify(texts.join(' ')).includes(wanted)
	const apps = useReactive(appList).filter((app) => matches(app.title, app.summary, ...app.libraries))
	const topics = HELP_TOPICS.filter((topic) => matches(topic.title, topic.summary))
	return (
		<div className="grid">
			<p className="muted small">{apps.length + topics.length} resultados para “{query}”</p>
			{apps.map((app) => (
				<div key={app.id} className="card">
					<div className="row">
						<AppIcon name={app.icon} size={18} />
						<strong className="grow">{app.title}</strong>
						<button type="button" className="btn" data-size="small" onClick={() => openApp(app)}>Abrir app</button>
					</div>
					<p className="muted small">{app.summary}</p>
				</div>
			))}
			{topics.map((topic) => (
				<div key={topic.id} className="card">
					<strong>Ajuda: {topic.title}</strong>
					<p className="muted small">{topic.summary}</p>
				</div>
			))}
		</div>
	)
}
