import { useState } from 'react'
import { LinearScale, ScaleUtils } from '@lotexiu/typescript'
import { useElementWidth } from '../use-element-width'
import { Tooltip } from './chart-frame'
import type { TPoint2D } from '@lotexiu/atlas/ui/charts/datasets'
import { useIntro } from './use-intro'

const MARGIN = { top: 12, right: 14, bottom: 28, left: 40 }
const TICK_COUNT = 5

export function ScatterChart({ points, animated, height = 300 }: { points: readonly TPoint2D[]; animated: boolean; height?: number }) {
	const [reference, width] = useElementWidth()
	const [hovered, setHovered] = useState<number | undefined>(undefined)
	const progress = useIntro(points.length, animated)
	const [xLow, xHigh] = ScaleUtils.nice(Math.min(...points.map((point) => point.x)), Math.max(...points.map((point) => point.x)), TICK_COUNT)
	const [yLow, yHigh] = ScaleUtils.nice(Math.min(...points.map((point) => point.y)), Math.max(...points.map((point) => point.y)), TICK_COUNT)
	const x = new LinearScale([xLow, xHigh], [MARGIN.left, width - MARGIN.right])
	const y = new LinearScale([yLow, yHigh], [height - MARGIN.bottom, MARGIN.top])
	return (
		<div ref={reference} style={{ position: 'relative', width: '100%', minWidth: 0 }}>
			<svg width={width} height={height} role="img" aria-label="Gráfico de dispersão" style={{ display: 'block' }}>
				{y.ticks(TICK_COUNT).map((tick) => <g key={`y${tick}`}><line x1={MARGIN.left} x2={width - MARGIN.right} y1={y.map(tick)} y2={y.map(tick)} stroke="var(--outline)" strokeDasharray="3 4" opacity="0.6" /><text x={MARGIN.left - 6} y={y.map(tick) + 4} textAnchor="end" fontSize="10" fill="var(--muted)">{tick}</text></g>)}
				{x.ticks(TICK_COUNT).map((tick) => <text key={`x${tick}`} x={x.map(tick)} y={height - 8} textAnchor="middle" fontSize="10" fill="var(--muted)">{tick}</text>)}
				{points.map((point, index) => (
					<circle key={index} cx={x.map(point.x)} cy={y.map(point.y)} r={point.size * progress * (hovered === index ? 1.4 : 1)} fill="var(--accent)" opacity={hovered === undefined || hovered === index ? 0.75 : 0.3} stroke="var(--surface)" onPointerEnter={() => setHovered(index)} onPointerLeave={() => setHovered(undefined)} />
				))}
			</svg>
			{hovered !== undefined && <Tooltip x={x.map(points[hovered].x)} y={y.map(points[hovered].y) - 8}>x {points[hovered].x.toFixed(1)} · y {points[hovered].y.toFixed(1)}</Tooltip>}
		</div>
	)
}
