import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { LinearScale, LogScale, NumberFieldUtils, PathBuilder } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { useElementSize } from '../../ui/use-element-size'
import { activeBands, frequencyRange, responseOf } from '@lotexiu/atlas/apps/equalizador/filters'
import { heatColors, bandColor } from '@lotexiu/atlas/apps/equalizador/heat'
import { hasGain, usesControl } from '@lotexiu/atlas/apps/equalizador/kinds'
import { levelAt } from '@lotexiu/atlas/apps/equalizador/formats'
import { LIMITS } from '@lotexiu/atlas/apps/equalizador/limits'
import { addBand, equalizerBands, equalizerChosenBand, selectBand, equalizerComparison, equalizerEnabled, equalizerPreamp, equalizerSelected, formatFrequency, measurementCurve, originalShown, removeBand, selectedLineShown, targetCurve, updateBand } from '@lotexiu/atlas/apps/equalizador/state'
import type { TBand } from '@lotexiu/atlas/apps/equalizador/types'

const COMPACT_HEIGHT = 170
const MARGIN = { top: 10, right: 10, bottom: 18, left: 34 }
const SAMPLES = 240
const GAIN_TICKS = [-24, -18, -12, -6, 0, 6, 12, 18, 24]
const COMPACT_GAIN_TICKS = [-24, -12, 0, 12, 24]
const LINE_REACH = 14
const DOT_REACH = 20
const DRAG_THRESHOLD = 3

const FREQUENCIES = frequencyRange(SAMPLES)

const QUALITY_WHEEL_STEP = 1.12
const QUALITY_OFFSET = 0.05
const MINIMUM_WHEEL_CEILING = 20
const GAIN_WHEEL_STEP = 0.5

const heightOf = (band: TBand) => (hasGain(band.type) ? band.gain : 0)

export function ResponseGraph() {
	const [reference, { width, height }] = useElementSize(720, 230)
	const graphReference = useRef<SVGSVGElement>(null)
	const draggedReference = useRef<{ index: number; startX: number; startY: number; offset: number; moved: boolean } | null>(null)
	const bandAddedByPressReference = useRef<{ index: number; pressesSince: number } | undefined>(undefined)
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
	const [overDot, setOverDot] = useState(false)
	const [dragging, setDragging] = useState(false)
	const [focused, setFocused] = useState(false)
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

	const dotY = (band: TBand) => gainAxis.map(heightOf(band) + preamp + levelAt(measurement, band.frequency))

	const dotNear = (horizontal: number, vertical: number) => {
		let nearest: { index: number; distance: number } | undefined
		bands.forEach((band, index) => {
			const distance = Math.hypot(horizontal - frequencyAxis.map(band.frequency), vertical - dotY(band))
			if (distance > DOT_REACH) return
			if (nearest === undefined || distance < nearest.distance || (distance === nearest.distance && index === selected)) nearest = { index, distance }
		})
		return nearest?.index
	}

	const lineUnder = (event: { clientX: number; clientY: number }) => {
		if (bands.length >= LIMITS.bands) return null
		const { horizontal, vertical, frequency } = pointOf(event)
		if (dotNear(horizontal, vertical) !== undefined) return null
		return Math.abs(vertical - gainAxis.map(lineAt(frequency))) <= LINE_REACH ? { x: horizontal, y: vertical, frequency } : null
	}

	useEffect(() => {
		const graph = graphReference.current
		if (graph === null) return
		const adjust = (event: WheelEvent) => {
			event.preventDefault()
			const delta = NumberFieldUtils.wheelDelta(event)
			if (delta === 0) return
			const index = equalizerSelected()
			const band = equalizerBands()[index]
			const upward = delta < 0
			if (event.shiftKey) {
				if (!usesControl(band.type, 'gain')) return
				const stepped = Math.round((band.gain + (upward ? GAIN_WHEEL_STEP : -GAIN_WHEEL_STEP)) / GAIN_WHEEL_STEP) * GAIN_WHEEL_STEP
				updateBand(index, { gain: Math.min(Math.max(stepped, LIMITS.gain.minimum), LIMITS.gain.maximum) })
				return
			}
			if (!usesControl(band.type, 'quality')) return
			const stepped = (band.quality + QUALITY_OFFSET) * (upward ? QUALITY_WHEEL_STEP : 1 / QUALITY_WHEEL_STEP) - QUALITY_OFFSET
			updateBand(index, { quality: Math.min(Math.max(stepped, 0), Math.max(MINIMUM_WHEEL_CEILING, band.quality)) })
		}
		graph.addEventListener('wheel', adjust, { passive: false })
		return () => graph.removeEventListener('wheel', adjust)
	}, [])

	const startDrag = (event: PointerEvent<SVGSVGElement>, index: number, offset: number) => {
		event.currentTarget.setPointerCapture(event.pointerId)
		event.currentTarget.focus({ preventScroll: true })
		const { horizontal, vertical } = pointOf(event)
		draggedReference.current = { index, startX: horizontal, startY: vertical, offset, moved: false }
		equalizerChosenBand.set(index)
		setHover(null)
		setDragging(true)
	}

	const drag = (event: PointerEvent) => {
		const dragged = draggedReference.current
		if (dragged === null) return
		const { horizontal, vertical } = pointOf(event)
		if (!dragged.moved && Math.hypot(horizontal - dragged.startX, vertical - dragged.startY) < DRAG_THRESHOLD) return
		dragged.moved = true
		const frequency = frequencyAxis.invert(horizontal)
		const gain = gainAxis.invert(vertical - dragged.offset)
		const band = equalizerBands()[dragged.index]
		updateBand(dragged.index, hasGain(band.type) ? { frequency, gain: gain - preamp - levelAt(measurement, frequency) } : { frequency })
	}

	const pull = (event: PointerEvent<SVGSVGElement>) => {
		if (event.button !== 0) return
		if (bandAddedByPressReference.current !== undefined) bandAddedByPressReference.current.pressesSince += 1
		const { horizontal, vertical } = pointOf(event)
		const near = dotNear(horizontal, vertical)
		if (near !== undefined) {
			startDrag(event, near, vertical - dotY(bands[near]))
			return
		}
		const found = lineUnder(event)
		if (found === null) {
			event.currentTarget.focus({ preventScroll: true })
			return
		}
		const index = addBand(found.frequency, 0)
		if (index === undefined) return
		bandAddedByPressReference.current = { index, pressesSince: 0 }
		startDrag(event, index, 0)
	}

	const track = (event: PointerEvent) => {
		if (draggedReference.current !== null) {
			drag(event)
			return
		}
		const { horizontal, vertical } = pointOf(event)
		setOverDot(dotNear(horizontal, vertical) !== undefined)
		setHover(lineUnder(event))
	}

	const release = () => {
		draggedReference.current = null
		setDragging(false)
	}

	const steer = (event: KeyboardEvent) => {
		const index = selected
		const band = bands[index]
		const moves: Record<string, () => void> = {
			ArrowLeft: () => updateBand(index, { frequency: band.frequency / 1.06 }),
			ArrowRight: () => updateBand(index, { frequency: band.frequency * 1.06 }),
			ArrowUp: () => updateBand(index, { gain: band.gain + 0.5 }),
			ArrowDown: () => updateBand(index, { gain: band.gain - 0.5 }),
			PageUp: () => selectBand(index - 1),
			PageDown: () => selectBand(index + 1),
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
				role="application"
				aria-label={`Curva do equalizador. Banda ${selected + 1} selecionada: ${formatFrequency(bands[selected].frequency)}, ${bands[selected].gain} dB. Setas movem, Page Up e Page Down trocam de banda, Delete remove.`}
				tabIndex={0}
				onKeyDown={steer}
				onFocus={() => setFocused(true)}
				onBlur={() => setFocused(false)}
				style={{ position: 'absolute', inset: 0, touchAction: 'none', outline: 'none', cursor: dragging ? 'grabbing' : overDot ? 'grab' : hover === null ? 'crosshair' : 'copy' }}
				onPointerDown={pull}
				onPointerMove={track}
				onPointerUp={release}
				onPointerCancel={release}
				onPointerLeave={() => {
					setHover(null)
					setOverDot(false)
				}}
				onDoubleClick={(event) => {
					const { horizontal, vertical, frequency, gain } = pointOf(event)
					const near = dotNear(horizontal, vertical)
					const addedByThisDoubleClick = bandAddedByPressReference.current
					bandAddedByPressReference.current = undefined
					if (near !== undefined) {
						if (addedByThisDoubleClick?.index === near && addedByThisDoubleClick.pressesSince === 1) return
						removeBand(near)
						return
					}
					if (hover !== null) return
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
						cy={dotY(band)}
						r={index === selected ? 9 : 7}
						fill={index === selected ? bandColor(bands, band) : 'var(--raised)'}
						stroke={activeList.includes(band) ? bandColor(bands, band) : 'var(--muted)'}
						strokeWidth={index === selected && focused ? 4 : 2}
						pointerEvents="none"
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
