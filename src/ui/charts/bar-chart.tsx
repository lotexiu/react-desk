import { useState } from 'react'
import { LinearScale, PathBuilder, ScaleUtils } from '@lotexiu/typescript'
import { useElementWidth } from '../use-element-width'
import { Tooltip } from './chart-frame'
import type { TSlice } from '@lotexiu/atlas/ui/charts/datasets'
import { SERIES_COLORS } from '@lotexiu/atlas/ui/charts/palette'
import { useIntro } from './use-intro'

const MARGIN = { top: 12, right: 14, bottom: 28, left: 40 }
const TICK_COUNT = 5
const BAR_RATIO = 0.62

export function BarChart({ slices, horizontal, animated, height = 300 }: { slices: readonly TSlice[]; horizontal: boolean; animated: boolean; height?: number }) {
	const [reference, width] = useElementWidth()
	const [hovered, setHovered] = useState<number | undefined>(undefined)
	const progress = useIntro(`${slices.length}-${horizontal}`, animated)
	const [, high] = ScaleUtils.nice(0, Math.max(1, ...slices.map((slice) => slice.value)), TICK_COUNT)
	const valueScale = new LinearScale([0, high], horizontal ? [MARGIN.left + 36, width - MARGIN.right] : [height - MARGIN.bottom, MARGIN.top])
	const categoryLength = (horizontal ? height - MARGIN.top - MARGIN.bottom : width - MARGIN.left - MARGIN.right) / slices.length
	return (
		<div ref={reference} style={{ position: 'relative', width: '100%', minWidth: 0 }}>
			<svg width={width} height={height} role="img" aria-label="Gráfico de barras" style={{ display: 'block' }}>
				{valueScale.ticks(TICK_COUNT).map((tick) => horizontal
					? <g key={tick}><line x1={valueScale.map(tick)} x2={valueScale.map(tick)} y1={MARGIN.top} y2={height - MARGIN.bottom} stroke="var(--outline)" strokeDasharray="3 4" opacity="0.6" /><text x={valueScale.map(tick)} y={height - 10} textAnchor="middle" fontSize="10" fill="var(--muted)">{tick}</text></g>
					: <g key={tick}><line x1={MARGIN.left} x2={width - MARGIN.right} y1={valueScale.map(tick)} y2={valueScale.map(tick)} stroke="var(--outline)" strokeDasharray="3 4" opacity="0.6" /><text x={MARGIN.left - 6} y={valueScale.map(tick) + 4} textAnchor="end" fontSize="10" fill="var(--muted)">{tick}</text></g>
				)}
				{slices.map((slice, index) => {
					const start = (horizontal ? MARGIN.top : MARGIN.left) + categoryLength * (index + (1 - BAR_RATIO) / 2)
					const thickness = categoryLength * BAR_RATIO
					const length = horizontal ? (valueScale.map(slice.value) - valueScale.map(0)) * progress : (valueScale.map(0) - valueScale.map(slice.value)) * progress
					const path = horizontal
						? PathBuilder.roundedRect(valueScale.map(0), start, Math.max(0, length), thickness, 6)
						: PathBuilder.roundedRect(start, valueScale.map(0) - length, thickness, Math.max(0, length), 6)
					return (
						<g key={slice.name} onPointerEnter={() => setHovered(index)} onPointerLeave={() => setHovered(undefined)}>
							<path d={path} fill={SERIES_COLORS[index % SERIES_COLORS.length]} opacity={hovered === undefined || hovered === index ? 1 : 0.45} style={{ transition: 'opacity 120ms' }} />
							{horizontal
								? <text x={MARGIN.left + 30} y={start + thickness / 2 + 4} textAnchor="end" fontSize="11" fill="var(--text)">{slice.name}</text>
								: <text x={start + thickness / 2} y={height - 10} textAnchor="middle" fontSize="11" fill="var(--text)">{slice.name}</text>}
						</g>
					)
				})}
			</svg>
			{hovered !== undefined && !horizontal && <Tooltip x={MARGIN.left + categoryLength * (hovered + 0.5)} y={valueScale.map(slices[hovered].value)}><strong>{slices[hovered].name}</strong>: {slices[hovered].value}</Tooltip>}
		</div>
	)
}
