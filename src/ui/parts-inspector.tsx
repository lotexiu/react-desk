import { useTracked } from '@lotexiu/react'

type TPartFactories = Readonly<Record<string, () => unknown>>

export function PartsInspector({ title, value, parts }: { title: string; value: () => unknown; parts: TPartFactories }) {
	const text = useTracked(() => {
		const attributes = Object.fromEntries(Object.entries(parts).map(([name, factory]) => [name, factory()]))
		return JSON.stringify({ value: value(), parts: attributes }, null, 1)
	}, [value, parts])
	return (
		<div className="grid" style={{ gap: 4 }}>
			<h3>{title}</h3>
			<pre className="code" style={{ maxHeight: 180 }}>{text}</pre>
		</div>
	)
}
