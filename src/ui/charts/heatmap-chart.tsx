import { useState } from 'react'
import { PathBuilder } from '@lotexiu/typescript'
import { useElementWidth } from '../use-element-width'
import { WEEKDAY_LABELS } from '@lotexiu/atlas/ui/charts/palette'
import { useIntro } from './use-intro'

const MARGIN = { top: 8, left: 36, bottom: 22 }
const CELL_GAP = 3
const HOURS = 24
const HEIGHT = 240

export function HeatmapChart({ grid, animated }: { grid: readonly (readonly number[])[]; animated: boolean }) {
	const [reference, width] = useElementWidth()
	const [hovered, setHovered] = useState<{ day: number; hour: number } | undefined>(undefined)
	const progress = useIntro(grid.length, animated)
	const cellWidth = (width - MARGIN.left - 8) / HOURS
	const cellHeight = (HEIGHT - MARGIN.top - MARGIN.bottom) / grid.length
	return (
		<div className="grid" style={{ gap: 6 }}>
			<div ref={reference} style={{ width: '100%', minWidth: 0, overflow: 'hidden' }}>
				<svg width={width} height={HEIGHT} role="img" aria-label="Mapa de calor de atividade">
					{grid.map((row, day) => (
						<g key={day}>
							<text x={MARGIN.left - 8} y={MARGIN.top + cellHeight * (day + 0.5) + 4} textAnchor="end" fontSize="10" fill="var(--muted)">{WEEKDAY_LABELS[day]}</text>
							{row.map((value, hour) => (
								<path key={hour} d={PathBuilder.roundedRect(MARGIN.left + cellWidth * hour + CELL_GAP / 2, MARGIN.top + cellHeight * day + CELL_GAP / 2, cellWidth - CELL_GAP, cellHeight - CELL_GAP, 4)} fill="var(--accent)" opacity={(0.08 + value * 0.92) * progress} stroke={hovered?.day === day && hovered.hour === hour ? 'var(--text)' : 'none'} onPointerEnter={() => setHovered({ day, hour })} onPointerLeave={() => setHovered(undefined)} />
							))}
						</g>
					))}
					{[0, 6, 12, 18, 23].map((hour) => <text key={hour} x={MARGIN.left + cellWidth * (hour + 0.5)} y={HEIGHT - 6} textAnchor="middle" fontSize="10" fill="var(--muted)">{hour}h</text>)}
				</svg>
			</div>
			<span className="small muted">{hovered === undefined ? 'Passe o mouse sobre uma célula.' : `${WEEKDAY_LABELS[hovered.day]} às ${hovered.hour}h: ${Math.round(grid[hovered.day][hovered.hour] * 100)}% de atividade`}</span>
		</div>
	)
}
