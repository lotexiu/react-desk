import { useReactive } from '@lotexiu/react'
import { desk } from '../../core/desk'
import { allProfiles, profileVersion } from '../../core/profiles'

export function Processes() {
	useReactive(profileVersion)
	const windows = useReactive(desk.windows)
	const profiles = allProfiles()
	const rows = windows.map((managed) => {
		const profile = profiles.find((candidate) => candidate.appId === managed.data.app.id)
		return { id: managed.id, app: managed.data.app, profile }
	}).sort((left, right) => (right.profile?.totalMilliseconds ?? 0) - (left.profile?.totalMilliseconds ?? 0))
	const grandTotal = rows.reduce((sum, row) => sum + (row.profile?.totalMilliseconds ?? 0), 0)
	return (
		<div className="page">
			<p className="muted small">Cada janela é medida pelo Profiler do React: quantas vezes renderizou e quanto tempo gastou. Quem renderiza demais aparece no topo.</p>
			<div className="card" style={{ overflow: 'auto' }}>
				<table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
					<thead><tr className="muted" style={{ textAlign: 'left' }}><th>Janela</th><th>Renders</th><th>Última</th><th>Média</th><th>Total</th><th>Parte</th><th>Libs</th></tr></thead>
					<tbody>
						{rows.map(({ id, app, profile }) => {
							const share = grandTotal === 0 ? 0 : ((profile?.totalMilliseconds ?? 0) / grandTotal) * 100
							return (
								<tr key={id}>
									<td><strong>{app.title}</strong></td>
									<td className="mono">{profile?.renders ?? 0}</td>
									<td className="mono">{profile === undefined ? '—' : `${profile.lastMilliseconds.toFixed(1)} ms`}</td>
									<td className="mono">{profile === undefined || profile.renders === 0 ? '—' : `${(profile.totalMilliseconds / profile.renders).toFixed(1)} ms`}</td>
									<td className="mono">{profile === undefined ? '—' : `${profile.totalMilliseconds.toFixed(0)} ms`}</td>
									<td style={{ minWidth: 80 }}><div style={{ height: 8, background: 'var(--outline)', borderRadius: 999 }}><div style={{ width: `${share}%`, height: '100%', background: 'var(--accent)', borderRadius: 999 }} /></div></td>
									<td className="small muted">{app.libraries.length}</td>
								</tr>
							)
						})}
					</tbody>
				</table>
			</div>
		</div>
	)
}
