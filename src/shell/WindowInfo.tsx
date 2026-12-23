import { useReactive } from '@lotexiu/react'
import { describeLibrary } from '../framework'
import { profileSnapshot } from '@lotexiu/atlas/core/profiles'
import type { TAppDefinition } from '@lotexiu/atlas/core/types'

export function WindowInfo({ app }: { app: TAppDefinition }) {
	const profile = useReactive(profileSnapshot).get(app.id)
	const average = profile === undefined || profile.renders === 0 ? undefined : profile.totalMilliseconds / profile.renders
	return (
		<aside className="window-info" aria-label={`O que ${app.title} usa`}>
			<h3>O que esta janela usa</h3>
			<div className="grid" style={{ gap: 8 }}>
				{app.libraries.map((library) => {
					const info = describeLibrary(library)
					return (
						<div key={library} className="grid" style={{ gap: 2 }}>
							<div className="row" style={{ gap: 6 }}>
								<span className="badge mono">{library}</span>
								{info !== undefined && <span className="small muted">{info.package}</span>}
							</div>
							{info !== undefined && <span className="small">{info.summary}</span>}
						</div>
					)
				})}
			</div>
			<h3>Desempenho desta janela</h3>
			<div className="row small">
				<span className="badge">renders: {profile?.renders ?? 0}</span>
				<span className="badge">última {profile === undefined ? '—' : `${profile.lastMilliseconds.toFixed(1)} ms`}</span>
				<span className="badge">média {average === undefined ? '—' : `${average.toFixed(1)} ms`}</span>
			</div>
		</aside>
	)
}
