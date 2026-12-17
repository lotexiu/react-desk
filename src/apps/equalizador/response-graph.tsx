import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { LinearScale, LogScale, PathBuilder } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { useElementSize } from '../../ui/use-element-size'
import { activeBands, frequencyRange, responseOf } from './filters'
import { heatColors, bandColor } from './heat'
import { hasGain, usesControl } from './kinds'
import { levelAt } from './formats'
import { LIMITS } from './limits'
import { addBand, equalizerBands, equalizerChosenBand, equalizerComparison, equalizerEnabled, equalizerPreamp, equalizerSelected, formatFrequency, measurementCurve, originalShown, removeBand, selectedLineShown, targetCurve, updateBand } from './state'
import type { TBand } from './types'

const COMPACT_HEIGHT = 170
const MARGIN = { top: 10, right: 10, bottom: 18, left: 34 }
const SAMPLES = 240
const GAIN_TICKS = [-24, -18, -12, -6, 0, 6, 12, 18, 24]
const COMPACT_GAIN_TICKS = [-24, -12, 0, 12, 24]
const LINE_REACH = 14

const FREQUENCIES = frequencyRange(SAMPLES)

const QUALITY_WHEEL_STEP = 1.12
const QUALITY_OFFSET = 0.05
const MINIMUM_WHEEL_CEILING = 20

const heightOf = (band: TBand) => (hasGain(band.type) ? band.gain : 0)

export function ResponseGraph() {
	const [reference, { width, height }] = useElementSize(720, 230)
	const graphReference = useRef<SVGSVGElement>(null)
	const draggedReference = useRef<number | null>(null)
	const bands = useReactive(equalizerBands)
	const selected = useReactive(equalizerSelected)
	const preamp = useReactive(equalizerPreamp)
	const enabled = useReactive(equalizerEnabled)
	const comparison = useReactive(equalizerComparison)
	const measurement = useReactive(measurementCurve)
	const target = useReactive(targetCurve)
	const showOriginal = useReactive(originalShown)
	const showSelected = useReactive(selectedLineShown)
	const [hover, setHover] = useState<{ x: number; y: number; frequency: number } | null>(null)
	const frequencyAxis = new LogScale([LIMITS.frequency.minimum, LIMITS.frequency.maximum], [MARGIN.left, width - MARGIN.right])
	const gainAxis = new LinearScale([LIMITS.gain.minimum, LIMITS.gain.maximum], [height - MARGIN.bottom, MARGIN.top], { clamp: true })
	const curve = (values: readonly number[]) => PathBuilder.polygon(values.map((value, index) => ({ x: frequencyAxis.map(FREQUENCIES[index]), y: gainAxis.map(value) })), false)
	const measured = FREQUENCIES.map((frequency) => levelAt(measurement, frequency))
	const original = measured.map((level) => level + preamp)
	const total = responseOf(activeBands(bands), FREQUENCIES).map((value, index) => value + original[index])
	const single = responseOf([bands[selected]], FREQUENCIES).map((value, index) => value + original[index])
	const compared = comparison === undefined ? undefined : responseOf(activeBands(comparison.bands), FREQUENCIES).map((value, index) => value + measured[index] + comparison.preamp)
	const wanted = target === undefined ? undefined : FREQUENCIES.map((frequency) => levelAt(target, frequency) + preamp)
	const activeList = activeBands(bands)
	const lineAt = (frequency: number) => responseOf(activeList, [frequency])[0] + preamp + levelAt(measurement, frequency)
	const heat = heatColors(bands, FREQUENCIES)
	const heatIdentifier = useId()

	const pointOf = (event: { clientX: number; clientY: number }) => {
		const bounds = graphReference.current!.getBoundingClientRect()
		const horizontal = ((event.clientX - bounds.left) / bounds.width) * width
		const vertical = ((event.clientY - bounds.top) / bounds.height) * height
		return { horizontal, vertical, frequency: frequencyAxis.invert(horizontal), gain: gainAxis.invert(vertical) }
	}

	const lineUnder = (event: PointerEvent) => {
		if (event.target instanceof SVGCircleElement || bands.length >= LIMITS.bands) return null
		const { horizontal, vertical, frequency } = pointOf(event)
		return Math.abs(vertical - gainAxis.map(lineAt(frequency))) <= LINE_REACH ? { x: horizontal, y: vertical, frequency } : null
	}

	useEffect(() => {
		const graph = graphReference.current
		if (graph === null) return
		const narrow = (event: WheelEvent) => {
			event.preventDefault()
			const index = equalizerSelected()
			const band = equalizerBands()[index]
			if (!usesControl(band.type, 'quality')) return
			const stepped = (band.quality + QUALITY_OFFSET) * (event.deltaY < 0 ? QUALITY_WHEEL_STEP : 1 / QUALITY_WHEEL_STEP) - QUALITY_OFFSET
			updateBand(index, { quality: Math.min(Math.max(stepped, 0), Math.max(MINIMUM_WHEEL_CEILING, band.quality)) })
		}
		graph.addEventListener('wheel', narrow, { passive: false })
		return () => graph.removeEventListener('wheel', narrow)
	}, [])

	const grab = (event: PointerEvent<SVGCircleElement>, index: number) => {
		event.currentTarget.setPointerCapture(event.pointerId)
		draggedReference.current = index
		equalizerChosenBand.set(index)
	}

	const drag = (event: PointerEvent) => {
		const index = draggedReference.current
		if (index === null) return
		const { frequency, gain } = pointOf(event)
		const dragged = equalizerBands()[index]
		updateBand(index, hasGain(dragged.type) ? { frequency, gain: gain - preamp - levelAt(measurement, frequency) } : { frequency })
	}

	const pull = (event: PointerEvent<SVGSVGElement>) => {
		const found = event.button === 0 ? lineUnder(event) : null
		if (found === null) return
		const index = addBand(found.frequency, 0)
		if (index === undefined) return
		event.currentTarget.setPointerCapture(event.pointerId)
		draggedReference.current = index
		setHover(null)
	}

	const release = () => {
		draggedReference.current = null
	}

	const steer = (event: KeyboardEvent, index: number) => {
		const band = bands[index]
		const moves: Record<string, () => void> = {
			ArrowLeft: () => updateBand(index, { frequency: band.frequency / 1.06 }),
			ArrowRight: () => updateBand(index, { frequency: band.frequency * 1.06 }),
			ArrowUp: () => updateBand(index, { gain: band.gain + 0.5 }),
			ArrowDown: () => updateBand(index, { gain: band.gain - 0.5 }),
			Delete: () => removeBand(index),
			Backspace: () => removeBand(index),
		}
		const move = moves[event.key]
		if (move === undefined) return
		event.preventDefault()
		event.stopPropagation()
		move()
	}

	return (
		<div ref={reference} className="equalizer-plot">
			<svg
				ref={graphReference}
				width={width}
				height={height}
				role="group"
				aria-label="Curva do equalizador"
				style={{ position: 'absolute', inset: 0, touchAction: 'none', cursor: hover === null ? 'crosshair' : 'copy' }}
				onPointerDown={pull}
				onPointerMove={(event) => {
					if (draggedReference.current === null) setHover(lineUnder(event))
					else drag(event)
				}}
				onPointerUp={release}
				onPointerCancel={release}
				onPointerLeave={() => setHover(null)}
				onDoubleClick={(event) => {
					if (event.target instanceof SVGCircleElement || hover !== null) return
					const { frequency, gain } = pointOf(event)
					addBand(frequency, gain - preamp - levelAt(measurement, frequency))
				}}
			>
				{(height < COMPACT_HEIGHT ? COMPACT_GAIN_TICKS : GAIN_TICKS).map((tick) => (
					<g key={tick}>
						<line x1={MARGIN.left} x2={width - MARGIN.right} y1={gainAxis.map(tick)} y2={gainAxis.map(tick)} stroke="var(--outline)" strokeDasharray={tick === 0 ? undefined : '3 4'} opacity="0.6" />
						<text x={MARGIN.left - 6} y={gainAxis.map(tick) + 4} textAnchor="end" fontSize="10" fill="var(--muted)">{tick}</text>
					</g>
				))}
				{frequencyAxis.ticks().map((tick) => (
					<g key={tick}>
						<line x1={frequencyAxis.map(tick)} x2={frequencyAxis.map(tick)} y1={MARGIN.top} y2={height - MARGIN.bottom} stroke="var(--outline)" opacity="0.35" />
						<text x={frequencyAxis.map(tick)} y={height - 5} textAnchor="middle" fontSize="10" fill="var(--muted)">{tick < 1000 ? tick : `${tick / 1000}k`}</text>
					</g>
				))}
				{wanted !== undefined && <path d={curve(wanted)} fill="none" stroke="var(--muted)" strokeWidth="2" strokeDasharray="2 3" />}
				{showOriginal && <path d={curve(original)} fill="none" stroke="var(--success)" strokeWidth="1.5" />}
				{compared !== undefined && <path d={curve(compared)} fill="none" stroke="var(--warning)" strokeWidth="2" strokeDasharray="10 3" />}
				{showSelected && <path d={curve(single)} fill="none" stroke="var(--muted)" strokeWidth="1.5" strokeDasharray="6 4" />}
				<defs>
					<linearGradient id={heatIdentifier} gradientUnits="userSpaceOnUse" x1={MARGIN.left} x2={width - MARGIN.right} y1="0" y2="0">
						{heat.map((color, index) => (
							<stop key={index} offset={index / (heat.length - 1)} stopColor={color} />
						))}
					</linearGradient>
				</defs>
				<path d={curve(total)} fill="none" stroke={`url(#${heatIdentifier})`} strokeWidth="3" strokeLinejoin="round" opacity={enabled ? 1 : 0.35} />
				{bands.map((band, index) => (
					<circle
						key={index}
						cx={frequencyAxis.map(band.frequency)}
						cy={gainAxis.map(heightOf(band) + preamp + levelAt(measurement, band.frequency))}
						r={index === selected ? 9 : 7}
						fill={index === selected ? bandColor(bands, band) : 'var(--raised)'}
						stroke={activeList.includes(band) ? bandColor(bands, band) : 'var(--muted)'}
						strokeWidth="2"
						tabIndex={0}
						role="button"
						aria-label={`Banda ${index + 1}: ${formatFrequency(band.frequency)}, ${band.gain} dB`}
						aria-pressed={index === selected}
						style={{ cursor: 'grab', outline: 'none' }}
						onFocus={() => equalizerChosenBand.set(index)}
						onPointerDown={(event) => grab(event, index)}
						onDoubleClick={() => removeBand(index)}
						onKeyDown={(event) => steer(event, index)}
					/>
				))}
				{hover !== null && (
					<g pointerEvents="none">
						<circle cx={hover.x} cy={hover.y} r="8" fill="var(--raised)" stroke="var(--accent)" strokeWidth="2" />
						<path d={`M${hover.x - 4} ${hover.y}h8M${hover.x} ${hover.y - 4}v8`} stroke="var(--accent)" strokeWidth="2" />
						<text x={Math.min(hover.x + 12, width - 56)} y={hover.y - 8} fontSize="11" fill="var(--text)">{formatFrequency(hover.frequency)}</text>
					</g>
				)}
			</svg>
		</div>
	)
}
