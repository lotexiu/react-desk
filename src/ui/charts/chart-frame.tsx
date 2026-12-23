import type { ReactNode } from 'react'
import { SERIES_COLORS } from '@lotexiu/atlas/ui/charts/palette'

export function ChartLegend({ names, hidden, onToggle }: { names: readonly string[]; hidden?: ReadonlySet<string>; onToggle?: (name: string) => void }) {
	return (
		<div className="row small" style={{ gap: 12 }}>
			{names.map((name, index) => (
				<button key={name} type="button" className="help-link" style={{ color: 'inherit', textDecoration: 'none', opacity: hidden?.has(name) ? 0.35 : 1, display: 'inline-flex', alignItems: 'center', gap: 6 }} onClick={() => onToggle?.(name)}>
					<span style={{ width: 10, height: 10, borderRadius: 3, background: SERIES_COLORS[index % SERIES_COLORS.length] }} />
					{name}
				</button>
			))}
		</div>
	)
}

export function Tooltip({ x, y, children }: { x: number; y: number; children: ReactNode }) {
	return (
		<div className="card" style={{ position: 'absolute', left: x, top: y, pointerEvents: 'none', padding: '6px 10px', fontSize: 12, zIndex: 5, whiteSpace: 'nowrap', transform: 'translate(-50%, -110%)' }}>
			{children}
		</div>
	)
}
