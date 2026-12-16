import { useEffect, useRef } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { BIQUAD_GAIN_TYPES, BiquadUtils, LinearScale, LogScale, PathBuilder } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { useElementWidth } from '../../ui/use-element-width'
import { LIMITS, addBand, equalizerBands, equalizerChosenBand, equalizerEnabled, equalizerPreamp, equalizerSelected, formatFrequency, removeBand, updateBand } from './state'
import type { TBand } from './state'

const HEIGHT = 230
const MARGIN = { top: 10, right: 10, bottom: 18, left: 34 }
const SAMPLE_RATE = 48000
const SAMPLES = 240
const GAIN_TICKS = [-18, -12, -6, 0, 6, 12, 18]

const FREQUENCIES = Array.from({ length: SAMPLES }, (_unused, index) => LIMITS.frequency.minimum * (LIMITS.frequency.maximum / LIMITS.frequency.minimum) ** (index / (SAMPLES - 1)))

const heightOf = (band: TBand) => (BIQUAD_GAIN_TYPES.includes(band.type) ? band.gain : 0)

export function ResponseGraph() {
	const [reference, width] = useElementWidth(720)
	const graphReference = useRef<SVGSVGElement>(null)
	const draggedReference = useRef<number | null>(null)
	const bands = useReactive(equalizerBands)
	const selected = useReactive(equalizerSelected)
	const preamp = useReactive(equalizerPreamp)
	const enabled = useReactive(equalizerEnabled)
	const frequencyAxis = new LogScale([LIMITS.frequency.minimum, LIMITS.frequency.maximum], [MARGIN.left, width - MARGIN.right])
	const gainAxis = new LinearScale([LIMITS.gain.minimum, LIMITS.gain.maximum], [HEIGHT - MARGIN.bottom, MARGIN.top], { clamp: true })
	const curve = (values: readonly number[]) => PathBuilder.polygon(values.map((value, index) => ({ x: frequencyAxis.map(FREQUENCIES[index]), y: gainAxis.map(value) })), false)
	const total = BiquadUtils.response(bands, FREQUENCIES, SAMPLE_RATE).map((value) => value + preamp)
	const single = BiquadUtils.response([bands[selected]], FREQUENCIES, SAMPLE_RATE).map((value) => value + preamp)

	const pointOf = (event: { clientX: number; clientY: number }) => {
		const bounds = graphReference.current!.getBoundingClientRect()
		const horizontal = ((event.clientX - bounds.left) / bounds.width) * width
		const vertical = ((event.clientY - bounds.top) / bounds.height) * HEIGHT
		return { frequency: frequencyAxis.invert(horizontal), gain: gainAxis.invert(vertical) }
	}

	useEffect(() => {
		const graph = graphReference.current
		if (graph === null) return
		const narrow = (event: WheelEvent) => {
			event.preventDefault()
			const index = equalizerSelected()
			updateBand(index, { quality: equalizerBands()[index].quality * (event.deltaY < 0 ? 1.15 : 1 / 1.15) })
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
		updateBand(index, BIQUAD_GAIN_TYPES.includes(bands[index].type) ? { frequency, gain } : { frequency })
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
		}
		const move = moves[event.key]
		if (move === undefined) return
		event.preventDefault()
		event.stopPropagation()
		move()
	}

	return (
		<div ref={reference} style={{ width: '100%', minWidth: 0, overflow: 'hidden' }}>
			<svg
				ref={graphReference}
				width={width}
				height={HEIGHT}
				role="group"
				aria-label="Curva do equalizador"
				style={{ display: 'block', touchAction: 'none', cursor: 'crosshair' }}
				onDoubleClick={(event) => {
					if (event.target instanceof SVGCircleElement) return
					const { frequency, gain } = pointOf(event)
					addBand(frequency, gain - preamp)
				}}
			>
				{GAIN_TICKS.map((tick) => (
					<g key={tick}>
						<line x1={MARGIN.left} x2={width - MARGIN.right} y1={gainAxis.map(tick)} y2={gainAxis.map(tick)} stroke="var(--outline)" strokeDasharray={tick === 0 ? undefined : '3 4'} opacity="0.6" />
						<text x={MARGIN.left - 6} y={gainAxis.map(tick) + 4} textAnchor="end" fontSize="10" fill="var(--muted)">{tick}</text>
					</g>
				))}
				{frequencyAxis.ticks().map((tick) => (
					<g key={tick}>
						<line x1={frequencyAxis.map(tick)} x2={frequencyAxis.map(tick)} y1={MARGIN.top} y2={HEIGHT - MARGIN.bottom} stroke="var(--outline)" opacity="0.35" />
						<text x={frequencyAxis.map(tick)} y={HEIGHT - 5} textAnchor="middle" fontSize="10" fill="var(--muted)">{tick < 1000 ? tick : `${tick / 1000}k`}</text>
					</g>
				))}
				<path d={curve(single)} fill="none" stroke="var(--muted)" strokeWidth="1.5" strokeDasharray="6 4" />
				<path d={curve(total)} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinejoin="round" opacity={enabled ? 1 : 0.35} />
				{bands.map((band, index) => (
					<circle
						key={index}
						cx={frequencyAxis.map(band.frequency)}
						cy={gainAxis.map(heightOf(band) + preamp)}
						r={index === selected ? 9 : 7}
						fill={index === selected ? 'var(--accent)' : 'var(--raised)'}
						stroke="var(--accent)"
						strokeWidth="2"
						tabIndex={0}
						role="button"
						aria-label={`Banda ${index + 1}: ${formatFrequency(band.frequency)}, ${band.gain} dB`}
						aria-pressed={index === selected}
						style={{ cursor: 'grab', outline: 'none' }}
						onFocus={() => equalizerChosenBand.set(index)}
						onPointerDown={(event) => grab(event, index)}
						onPointerMove={drag}
						onPointerUp={release}
						onPointerCancel={release}
						onDoubleClick={() => removeBand(index)}
						onKeyDown={(event) => steer(event, index)}
					/>
				))}
			</svg>
		</div>
	)
}
