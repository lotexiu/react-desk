import { useRef } from 'react'
import type { TSegment } from '@lotexiu/atlas/apps/criador/highlight'

type TCodeEditorProps = {
	readonly label: string
	readonly value: string
	readonly segments?: readonly TSegment[]
	readonly onChange: (value: string) => void
}

export function CodeEditor({ label, value, segments, onChange }: TCodeEditorProps) {
	const layerReference = useRef<HTMLPreElement>(null)
	return (
		<div className="code-editor">
			<pre ref={layerReference} aria-hidden>
				{segments === undefined ? value : segments.map((segment, index) => <span key={index} data-kind={segment.kind}>{segment.text}</span>)}
				{'\n'}
			</pre>
			<textarea
				aria-label={label}
				value={value}
				wrap="off"
				spellCheck={false}
				autoCapitalize="off"
				autoComplete="off"
				onChange={(event) => onChange(event.target.value)}
				onScroll={(event) => {
					const layer = layerReference.current
					if (layer === null) return
					layer.scrollTop = event.currentTarget.scrollTop
					layer.scrollLeft = event.currentTarget.scrollLeft
				}}
			/>
		</div>
	)
}
