import { useEffect, useMemo } from 'react'
import { PathBuilder, Spring } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'

const WIDTH = 320
const HEIGHT = 220
const START_ANGLE = -120
const END_ANGLE = 120
const RADIUS = 110
const ZONES = [{ until: 0.6, color: 'var(--success)' }, { until: 0.85, color: 'var(--warning)' }, { until: 1, color: 'var(--danger)' }]

export function GaugeChart({ value, maximum = 100, label }: { value: number; maximum?: number; label: string }) {
	const spring = useMemo(() => new Spring(0, { stiffness: 90, damping: 9 }), [])
	useEffect(() => spring.set(value), [spring, value])
	const current = useReactive(spring.value)
	const center = { x: WIDTH / 2, y: HEIGHT / 2 + 20 }
	const ratio = Math.max(0, Math.min(1, current / maximum))
	const angleOf = (fraction: number) => START_ANGLE + (END_ANGLE - START_ANGLE) * fraction
	const needleTip = PathBuilder.polar(center, RADIUS - 18, angleOf(ratio))
	let previous = 0
	return (
		<svg width={WIDTH} height={HEIGHT} role="img" aria-label={`${label}: ${Math.round(value)}`} style={{ maxWidth: '100%' }}>
			{ZONES.map((zone) => {
				const path = PathBuilder.arc(center, RADIUS, angleOf(previous), angleOf(zone.until))
				previous = zone.until
				return <path key={zone.until} d={path} fill="none" stroke={zone.color} strokeWidth="14" opacity="0.35" />
			})}
			<path d={PathBuilder.arc(center, RADIUS, angleOf(0), angleOf(Math.max(0.001, ratio)))} fill="none" stroke="var(--accent)" strokeWidth="14" strokeLinecap="round" />
			<line x1={center.x} y1={center.y} x2={needleTip.x} y2={needleTip.y} stroke="var(--text)" strokeWidth="3" strokeLinecap="round" />
			<circle cx={center.x} cy={center.y} r="8" fill="var(--text)" />
			<text x={center.x} y={center.y + 44} textAnchor="middle" fontSize="28" fontWeight="700" fill="var(--text)">{Math.round(current)}</text>
			<text x={center.x} y={center.y + 62} textAnchor="middle" fontSize="11" fill="var(--muted)">{label}</text>
		</svg>
	)
}
