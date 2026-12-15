import type { TExtractedColor } from '@lotexiu/typescript'

export function ColorSwatches({ colors, onChoose }: { colors: readonly TExtractedColor[]; onChoose: (hex: string) => void }) {
	if (colors.length === 0) return <p className="muted small">Escolha um arquivo para ver as cores principais.</p>
	return (
		<div className="row" style={{ gap: 10, alignItems: 'stretch' }}>
			{colors.map((color) => (
				<button key={color.hex} type="button" className="card" onClick={() => onChoose(color.hex)} title={`Usar ${color.hex} como cor de destaque`} style={{ cursor: 'pointer', padding: 6, gap: 6, justifyItems: 'center', minWidth: 72 }}>
					<span style={{ width: 56, height: 40, borderRadius: 'calc(var(--radius) / 2)', background: color.hex, border: '1px solid var(--outline)' }} />
					<span className="mono small">{color.hex}</span>
					<span className="muted small">{Math.round(color.share * 100)}%</span>
				</button>
			))}
		</div>
	)
}
