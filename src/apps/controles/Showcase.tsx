import type { ReactNode } from 'react'

export function Showcase({ title, summary, children, inspector }: { title: string; summary: string; children: ReactNode; inspector?: ReactNode }) {
	return (
		<section className="card">
			<div>
				<h2>{title}</h2>
				<p className="muted small">{summary}</p>
			</div>
			<div className="grid" style={{ gridTemplateColumns: inspector === undefined ? '1fr' : 'minmax(0, 1fr) minmax(0, 1fr)', alignItems: 'start' }}>
				<div className="grid">{children}</div>
				{inspector}
			</div>
		</section>
	)
}
