import { PathBuilder } from '@lotexiu/typescript'
import type { TPoint } from '@lotexiu/typescript'
import { ChartLegend } from './chart-frame'
import { RADAR_AXIS_NAMES } from '@lotexiu/atlas/ui/charts/datasets'
import type { TSeriesData } from '@lotexiu/atlas/ui/charts/datasets'
import { SERIES_COLORS } from '@lotexiu/atlas/ui/charts/palette'
import { useIntro } from './use-intro'

const SIZE = 340
const RADIUS = 110
const RING_COUNT = 4
const FULL_TURN = 360

export function RadarChart({ series, animated }: { series: readonly TSeriesData[]; animated: boolean }) {
	const progress = useIntro(series.length, animated)
	const center = { x: SIZE / 2, y: SIZE / 2 }
	const axisCount = RADAR_AXIS_NAMES.length
	const angleOf = (index: number) => (FULL_TURN / axisCount) * index
	const ring = (fraction: number) => PathBuilder.polygon(RADAR_AXIS_NAMES.map((_, index) => PathBuilder.polar(center, RADIUS * fraction, angleOf(index))))
	return (
		<div className="grid" style={{ justifyItems: 'center', gap: 8 }}>
			<ChartLegend names={series.map((entry) => entry.name)} />
			<svg width={SIZE} height={SIZE} role="img" aria-label="Gráfico de radar">
				{Array.from({ length: RING_COUNT }, (_, index) => <path key={index} d={ring((index + 1) / RING_COUNT)} fill="none" stroke="var(--outline)" opacity="0.7" />)}
				{RADAR_AXIS_NAMES.map((name, index) => {
					const edge = PathBuilder.polar(center, RADIUS, angleOf(index))
					const label = PathBuilder.polar(center, RADIUS + 24, angleOf(index))
					return (
						<g key={name}>
							<line x1={center.x} y1={center.y} x2={edge.x} y2={edge.y} stroke="var(--outline)" opacity="0.7" />
							<text x={label.x} y={label.y + 4} textAnchor="middle" fontSize="11" fill="var(--text)">{name}</text>
						</g>
					)
				})}
				{series.map((entry, seriesIndex) => {
					const points: TPoint[] = entry.values.map((value, index) => PathBuilder.polar(center, (RADIUS * value / 100) * progress, angleOf(index)))
					const color = SERIES_COLORS[seriesIndex % SERIES_COLORS.length]
					return (
						<g key={entry.name}>
							<path d={PathBuilder.polygon(points)} fill={color} opacity="0.22" />
							<path d={PathBuilder.polygon(points)} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" />
							{points.map((point, index) => <circle key={index} cx={point.x} cy={point.y} r="3.5" fill={color} />)}
						</g>
					)
				})}
			</svg>
		</div>
	)
}
