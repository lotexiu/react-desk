import { useState } from 'react'
import type { PointerEvent } from 'react'
import { LinearScale, PathBuilder, ScaleUtils } from '@lotexiu/typescript'
import type { TPoint } from '@lotexiu/typescript'
import { useElementWidth } from '../use-element-width'
import { ChartLegend, Tooltip } from './chart-frame'
import type { TSeriesData } from '@lotexiu/atlas/ui/charts/datasets'
import { MONTH_LABELS, SERIES_COLORS } from '@lotexiu/atlas/ui/charts/palette'
import { useIntro } from './use-intro'

type TSeriesChartProps = {
	readonly series: readonly TSeriesData[]
	readonly mode: 'line' | 'area' | 'stacked'
	readonly smooth: boolean
	readonly animated: boolean
	readonly height?: number
}

const MARGIN = { top: 12, right: 14, bottom: 26, left: 40 }
const TICK_COUNT = 5

export function SeriesChart({ series, mode, smooth, animated, height = 300 }: TSeriesChartProps) {
	const [reference, width] = useElementWidth()
	const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set())
	const [hoverIndex, setHoverIndex] = useState<number | undefined>(undefined)
	const progress = useIntro(`${mode}-${series.length}`, animated)
	const visible = series.filter((entry) => !hidden.has(entry.name))
	const stacked = mode === 'stacked'
	const baselines = MONTH_LABELS.map(() => 0)
	const layers = visible.map((entry) => {
		const lower = [...baselines]
		const upper = entry.values.map((value, index) => lower[index] + value)
		if (stacked) upper.forEach((value, index) => (baselines[index] = value))
		return { entry, lower: stacked ? lower : entry.values.map(() => 0), upper: stacked ? upper : [...entry.values] }
	})
	const maximum = Math.max(1, ...layers.flatMap((layer) => layer.upper))
	const [low, high] = ScaleUtils.nice(0, maximum, TICK_COUNT)
	const x = new LinearScale([0, MONTH_LABELS.length - 1], [MARGIN.left, width - MARGIN.right])
	const y = new LinearScale([low, high], [height - MARGIN.bottom, MARGIN.top])
	const base = height - MARGIN.bottom
	const animate = (value: number) => base - (base - y.map(value)) * progress
	const pointsOf = (values: readonly number[]): TPoint[] => values.map((value, index) => ({ x: x.map(index), y: animate(value) }))
	const colorOf = (name: string) => SERIES_COLORS[series.findIndex((entry) => entry.name === name) % SERIES_COLORS.length]

	const track = (event: PointerEvent<SVGSVGElement>) => {
		const bounds = event.currentTarget.getBoundingClientRect()
		setHoverIndex(Math.max(0, Math.min(MONTH_LABELS.length - 1, Math.round(x.invert(event.clientX - bounds.left)))))
	}
	const toggle = (name: string) => setHidden((current) => {
		const next = new Set(current)
		if (next.has(name)) next.delete(name)
		else next.add(name)
		return next
	})

	return (
		<div className="grid" style={{ gap: 8 }}>
			<ChartLegend names={series.map((entry) => entry.name)} hidden={hidden} onToggle={toggle} />
			<div ref={reference} style={{ position: 'relative', width: '100%', minWidth: 0 }}>
				<svg width={width} height={height} role="img" aria-label="Gráfico de séries mensais" style={{ display: 'block', touchAction: 'none' }} onPointerMove={track} onPointerLeave={() => setHoverIndex(undefined)}>
					{y.ticks(TICK_COUNT).map((tick) => (
						<g key={tick}>
							<line x1={MARGIN.left} x2={width - MARGIN.right} y1={y.map(tick)} y2={y.map(tick)} stroke="var(--outline)" strokeDasharray="3 4" opacity="0.6" />
							<text x={MARGIN.left - 6} y={y.map(tick) + 4} textAnchor="end" fontSize="10" fill="var(--muted)">{tick}</text>
						</g>
					))}
					{MONTH_LABELS.map((label, index) => (
						<text key={label} x={x.map(index)} y={height - 8} textAnchor="middle" fontSize="10" fill="var(--muted)">{label}</text>
					))}
					{layers.map(({ entry, lower, upper }) => {
						const upperPoints = pointsOf(upper)
						const line = smooth ? PathBuilder.curve(upperPoints) : PathBuilder.polygon(upperPoints, false)
						const lowerPoints = pointsOf(lower).reverse()
						const closing = mode === 'line' ? '' : `L${lowerPoints.map((point) => `${point.x} ${point.y}`).join('L')}Z`
						return (
							<g key={entry.name}>
								{mode !== 'line' && <path d={line + closing} fill={colorOf(entry.name)} opacity={stacked ? 0.7 : 0.18} />}
								<path d={line} fill="none" stroke={colorOf(entry.name)} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
							</g>
						)
					})}
					{hoverIndex !== undefined && (
						<g>
							<line x1={x.map(hoverIndex)} x2={x.map(hoverIndex)} y1={MARGIN.top} y2={base} stroke="var(--muted)" strokeDasharray="4 4" />
							{layers.map(({ entry, upper }) => <circle key={entry.name} cx={x.map(hoverIndex)} cy={animate(upper[hoverIndex])} r="5" fill="var(--surface)" stroke={colorOf(entry.name)} strokeWidth="2.5" />)}
						</g>
					)}
				</svg>
				{hoverIndex !== undefined && (
					<Tooltip x={x.map(hoverIndex)} y={MARGIN.top + 40}>
						<strong>{MONTH_LABELS[hoverIndex]}</strong>
						{layers.map(({ entry }) => <div key={entry.name}><span style={{ color: colorOf(entry.name) }}>●</span> {entry.name}: {entry.values[hoverIndex]}</div>)}
					</Tooltip>
				)}
			</div>
		</div>
	)
}
