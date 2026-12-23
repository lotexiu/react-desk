import { useEffect, useRef, useState } from 'react'
import { FrameUtils, PathBuilder } from '@lotexiu/typescript'
import { whileElementVisible } from '@lotexiu/atlas/ui/while-visible'

const SIZE = 220
const CENTER = { x: SIZE / 2, y: SIZE / 2 }
const RADIUS = 100
const DEGREES_PER_HOUR = 30
const DEGREES_PER_MINUTE = 6
const HOUR_MARKS = Array.from({ length: 12 }, (_, index) => index)
const MINUTE_MARKS = Array.from({ length: 60 }, (_, index) => index)

function Hand({ degrees, length, width, color }: { degrees: number; length: number; width: number; color: string }) {
	const tip = PathBuilder.polar(CENTER, length, degrees)
	return <line x1={CENTER.x} y1={CENTER.y} x2={tip.x} y2={tip.y} stroke={color} strokeWidth={width} strokeLinecap="round" />
}

function ClockFace() {
	return (
		<>
			<circle cx={CENTER.x} cy={CENTER.y} r={RADIUS + 8} fill="var(--raised)" stroke="var(--outline)" strokeWidth="2" />
			{MINUTE_MARKS.map((mark) => {
				const outer = PathBuilder.polar(CENTER, RADIUS, mark * DEGREES_PER_MINUTE)
				const inner = PathBuilder.polar(CENTER, RADIUS - (mark % 5 === 0 ? 10 : 4), mark * DEGREES_PER_MINUTE)
				return <line key={mark} x1={outer.x} y1={outer.y} x2={inner.x} y2={inner.y} stroke="var(--muted)" strokeWidth={mark % 5 === 0 ? 2 : 1} />
			})}
			{HOUR_MARKS.map((mark) => {
				const label = PathBuilder.polar(CENTER, RADIUS - 22, mark * DEGREES_PER_HOUR)
				return <text key={mark} x={label.x} y={label.y + 4} textAnchor="middle" fontSize="12" fill="var(--text)">{mark === 0 ? 12 : mark}</text>
			})}
		</>
	)
}

function ClockHands() {
	const [now, setNow] = useState(() => new Date())
	const groupReference = useRef<SVGGElement>(null)
	useEffect(() => {
		if (groupReference.current === null) return
		return whileElementVisible(groupReference.current, () => {
			let cancel = () => {}
			const frame = () => {
				setNow(new Date())
				cancel = FrameUtils.schedule(frame)
			}
			cancel = FrameUtils.schedule(frame)
			return () => cancel()
		})
	}, [])
	const seconds = now.getSeconds() + now.getMilliseconds() / 1000
	const minutes = now.getMinutes() + seconds / 60
	const hours = (now.getHours() % 12) + minutes / 60
	return (
		<g ref={groupReference}>
			<Hand degrees={hours * DEGREES_PER_HOUR} length={52} width={5} color="var(--text)" />
			<Hand degrees={minutes * DEGREES_PER_MINUTE} length={76} width={3.5} color="var(--text)" />
			<Hand degrees={seconds * DEGREES_PER_MINUTE} length={88} width={1.5} color="var(--accent)" />
			<circle cx={CENTER.x} cy={CENTER.y} r="5" fill="var(--accent)" />
		</g>
	)
}

export function AnalogClock() {
	return (
		<svg width={SIZE} height={SIZE} role="img" aria-label="Relógio analógico">
			<ClockFace />
			<ClockHands />
		</svg>
	)
}
