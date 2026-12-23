import { useState } from 'react'
import { PathBuilder } from '@lotexiu/typescript'
import { ChartLegend } from './chart-frame'
import type { TSlice } from '@lotexiu/atlas/ui/charts/datasets'
import { SERIES_COLORS } from '@lotexiu/atlas/ui/charts/palette'
import { useIntro } from './use-intro'

const SIZE = 300
const RADIUS = 120
const HOLE_RATIO = 0.58
const FULL_TURN = 360
const GAP_DEGREES = 1.5

export function PieChart({ slices, donut, animated }: { slices: readonly TSlice[]; donut: boolean; animated: boolean }) {
	const [selected, setSelected] = useState<number | undefined>(undefined)
	const progress = useIntro(`${slices.length}-${donut}`, animated)
	const total = slices.reduce((sum, slice) => sum + slice.value, 0)
	const center = { x: SIZE / 2, y: SIZE / 2 }
	const sweeps = slices.map((slice) => (slice.value / total) * FULL_TURN * progress)
	const arcs = slices.map((slice, index) => {
		const start = sweeps.slice(0, index).reduce((sum, sweep) => sum + sweep, 0)
		return { slice, index, start, end: start + Math.max(0, sweeps[index] - GAP_DEGREES) }
	})
	const focus = selected === undefined ? undefined : slices[selected]
	return (
		<div className="row" style={{ gap: 24, justifyContent: 'center' }}>
			<svg width={SIZE} height={SIZE} role="img" aria-label="Gráfico de pizza">
				{arcs.map(({ slice, index, start, end }) => {
					const middle = PathBuilder.polar(center, selected === index ? 10 : 0, (start + end) / 2)
					const origin = { x: center.x + (middle.x - center.x), y: center.y + (middle.y - center.y) }
					const path = donut ? PathBuilder.arc(origin, RADIUS * (1 + HOLE_RATIO) / 2, start, end) : PathBuilder.slice(origin, RADIUS, start, end)
					return donut
						? <path key={slice.name} d={path} fill="none" stroke={SERIES_COLORS[index % SERIES_COLORS.length]} strokeWidth={RADIUS * (1 - HOLE_RATIO)} opacity={selected === undefined || selected === index ? 1 : 0.4} style={{ cursor: 'pointer', transition: 'opacity 120ms' }} onClick={() => setSelected(selected === index ? undefined : index)} />
						: <path key={slice.name} d={path} fill={SERIES_COLORS[index % SERIES_COLORS.length]} stroke="var(--surface)" strokeWidth="2" opacity={selected === undefined || selected === index ? 1 : 0.4} style={{ cursor: 'pointer', transition: 'opacity 120ms' }} onClick={() => setSelected(selected === index ? undefined : index)} />
				})}
				{donut && (
					<g textAnchor="middle">
						<text x={center.x} y={center.y - 2} fontSize="26" fontWeight="700" fill="var(--text)">{focus === undefined ? total : focus.value}</text>
						<text x={center.x} y={center.y + 18} fontSize="11" fill="var(--muted)">{focus === undefined ? 'total' : focus.name}</text>
					</g>
				)}
			</svg>
			<div className="grid" style={{ gap: 6 }}>
				<ChartLegend names={slices.map((slice) => slice.name)} />
				<span className="small muted">{focus === undefined ? 'Clique numa fatia para destacar.' : `${focus.name}: ${Math.round((focus.value / total) * 100)}% do total`}</span>
			</div>
		</div>
	)
}
