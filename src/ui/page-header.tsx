export function PageHeader({ title, summary }: { title: string; summary: string }) {
	return (
		<div>
			<h1>{title}</h1>
			<p className="muted small">{summary}</p>
		</div>
	)
}
