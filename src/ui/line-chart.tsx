import { LinearScale, PathBuilder, ScaleUtils } from '@lotexiu/typescript'
import type { TPoint } from '@lotexiu/typescript'
import { useElementWidth } from './use-element-width'

type TLineChartProps = {
	readonly values: readonly number[]
	readonly height?: number
	readonly color?: string
	readonly minimum?: number
	readonly maximum?: number
	readonly unit?: string
	readonly smooth?: boolean
	readonly threshold?: number
	readonly formatValue?: (value: number) => string
}

const MARGIN = { top: 8, right: 8, bottom: 6, left: 44 }
const TICK_COUNT = 4

export function LineChart({ values, height = 120, color = 'var(--accent)', minimum, maximum, unit = '', smooth = true, threshold, formatValue = (value) => String(Math.round(value * 10) / 10) }: TLineChartProps) {
	const [reference, width] = useElementWidth()
	const finite = values.filter(Number.isFinite)
	const [low, high] = ScaleUtils.nice(minimum ?? Math.min(0, ...finite), maximum ?? Math.max(1, ...finite), TICK_COUNT)
	const x = new LinearScale([0, Math.max(1, values.length - 1)], [MARGIN.left, width - MARGIN.right])
	const y = new LinearScale([low, high], [height - MARGIN.bottom, MARGIN.top], { clamp: true })
	const points: TPoint[] = values.map((value, index) => ({ x: x.map(index), y: y.map(Number.isFinite(value) ? value : low) }))
	const line = smooth ? PathBuilder.curve(points) : PathBuilder.polygon(points, false)
	const area = points.length > 1 ? `${line} L${points.at(-1)!.x} ${height - MARGIN.bottom} L${points[0].x} ${height - MARGIN.bottom} Z` : ''
	return (
		<div ref={reference} style={{ width: '100%', minWidth: 0, overflow: 'hidden' }}>
			<svg width={width} height={height} role="img" style={{ display: 'block' }}>
				{y.ticks(TICK_COUNT).map((tick) => (
					<g key={tick}>
						<line x1={MARGIN.left} x2={width - MARGIN.right} y1={y.map(tick)} y2={y.map(tick)} stroke="var(--outline)" strokeDasharray="3 4" opacity="0.6" />
						<text x={MARGIN.left - 6} y={y.map(tick) + 4} textAnchor="end" fontSize="10" fill="var(--muted)">{formatValue(tick)}{unit}</text>
					</g>
				))}
				{threshold !== undefined && <line x1={MARGIN.left} x2={width - MARGIN.right} y1={y.map(threshold)} y2={y.map(threshold)} stroke="var(--danger)" strokeDasharray="6 4" />}
				{area !== '' && <path d={area} fill={color} opacity="0.16" />}
				<path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
			</svg>
		</div>
	)
}
