import { useEffect, useMemo, useRef, useState } from 'react'
import { Eraser, Play, Pause, Shuffle, StepForward } from 'lucide-react'
import { Matrix, Random, Series, Signal, Slider, signal } from '@lotexiu/typescript'
import { useReactive, useSubscribe } from '@lotexiu/react'
import { useTicker } from '../../ui/use-ticker'
import { SliderView } from '../../ui/controls'
import { LineChart } from '../../ui/line-chart'
import { PageHeader } from '../../ui/page-header'

const COLUMNS = 56
const ROWS = 34
const CELL = 12
const GLIDER: readonly (readonly [number, number])[] = [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]]
const NEIGHBORS = [-1, 0, 1]
const SPEEDS = [800, 400, 200, 100, 50]

function createWorld(): Matrix<number> {
	return new Matrix<number>([COLUMNS, ROWS], Uint8Array as never, 0)
}

function countNeighbors(cells: ArrayLike<number>, column: number, row: number): number {
	let alive = 0
	for (const deltaRow of NEIGHBORS) {
		for (const deltaColumn of NEIGHBORS) {
			if (deltaRow === 0 && deltaColumn === 0) continue
			const neighborColumn = (column + deltaColumn + COLUMNS) % COLUMNS
			const neighborRow = (row + deltaRow + ROWS) % ROWS
			alive += cells[neighborColumn * ROWS + neighborRow]
		}
	}
	return alive
}

export function LifeLab() {
	const world = useMemo(() => createWorld(), [])
	const random = useMemo(() => new Random(4), [])
	const generation = useMemo(() => signal(0), [])
	const population = useMemo(() => new Series(120), [])
	const speed = useMemo(() => new Slider({ min: 0, max: SPEEDS.length - 1, step: 1, value: 2, format: (index) => `${SPEEDS[index]} ms` }), [])
	const speedIndex = useReactive(speed.value)
	const [running, setRunning] = useState(false)
	const clock = useTicker(SPEEDS[speedIndex], running)
	const generationValue = useReactive(generation)
	const populationValues = useReactive(population.values)
	const latestPopulation = useReactive(population.latest)
	const canvasReference = useRef<HTMLCanvasElement>(null)
	const paintingReference = useRef<number | undefined>(undefined)

	const countPopulation = () => {
		const cells = world.data() as ArrayLike<number>
		let alive = 0
		for (let index = 0; index < cells.length; index++) alive += cells[index]
		return alive
	}

	const draw = () => {
		const context = canvasReference.current?.getContext('2d')
		if (context === null || context === undefined) return
		const cells = world.data() as ArrayLike<number>
		const style = getComputedStyle(canvasReference.current!)
		context.fillStyle = style.getPropertyValue('--surface') || '#111'
		context.fillRect(0, 0, COLUMNS * CELL, ROWS * CELL)
		context.fillStyle = style.getPropertyValue('--accent') || '#7c5cff'
		for (let column = 0; column < COLUMNS; column++) for (let row = 0; row < ROWS; row++) if (cells[column * ROWS + row] === 1) context.fillRect(column * CELL + 1, row * CELL + 1, CELL - 2, CELL - 2)
	}

	const step = () => {
		const cells = world.data() as ArrayLike<number>
		const next = Uint8Array.from(cells as ArrayLike<number>)
		for (let column = 0; column < COLUMNS; column++) {
			for (let row = 0; row < ROWS; row++) {
				const neighbors = countNeighbors(cells, column, row)
				const alive = cells[column * ROWS + row] === 1
				next[column * ROWS + row] = neighbors === 3 || (alive && neighbors === 2) ? 1 : 0
			}
		}
		Signal.batch(() => {
			for (let column = 0; column < COLUMNS; column++) for (let row = 0; row < ROWS; row++) if (next[column * ROWS + row] !== cells[column * ROWS + row]) world.set(next[column * ROWS + row], column, row)
		})
		generation.update((value) => value + 1)
		population.push(countPopulation())
	}

	useSubscribe(world.data, draw)
	useSubscribe(clock.count, step)
	useEffect(() => draw())

	const cellAt = (event: React.PointerEvent<HTMLCanvasElement>): [number, number] => {
		const bounds = event.currentTarget.getBoundingClientRect()
		return [Math.min(COLUMNS - 1, Math.max(0, Math.floor(((event.clientX - bounds.left) / bounds.width) * COLUMNS))), Math.min(ROWS - 1, Math.max(0, Math.floor(((event.clientY - bounds.top) / bounds.height) * ROWS)))]
	}
	const paint = (event: React.PointerEvent<HTMLCanvasElement>, value: number) => {
		const [column, row] = cellAt(event)
		if (world.get(column, row) !== value) world.set(value, column, row)
	}
	const fillRandom = () => {
		Signal.batch(() => {
			for (let column = 0; column < COLUMNS; column++) for (let row = 0; row < ROWS; row++) world.set(random.chance(0.28) ? 1 : 0, column, row)
		})
		generation.set(0)
		population.clear()
		population.push(countPopulation())
	}
	const clear = () => {
		Signal.batch(() => {
			for (let column = 0; column < COLUMNS; column++) for (let row = 0; row < ROWS; row++) world.set(0, column, row)
		})
		generation.set(0)
		population.clear()
	}
	const placeGlider = () => {
		for (const [column, row] of GLIDER) world.set(1, column + 2, row + 2)
	}

	return (
		<div className="page">
			<PageHeader title="Jogo da vida" summary="O mundo é um Matrix (grade em um único buffer). Clique e arraste para desenhar células; cada geração muda só o que precisa mudar e a população vira uma Series." />
			<div className="row">
				<button className="btn" data-kind="primary" onClick={() => setRunning(!running)}>{running ? <Pause size={14} /> : <Play size={14} />} {running ? 'Pausar' : 'Rodar'}</button>
				<button className="btn" data-size="small" onClick={step}><StepForward size={14} /> Passo</button>
				<button className="btn" data-size="small" onClick={fillRandom}><Shuffle size={14} /> Aleatório</button>
				<button className="btn" data-size="small" onClick={placeGlider}>Planador</button>
				<button className="btn" data-size="small" onClick={clear}><Eraser size={14} /> Limpar</button>
				<div className="row" style={{ flexWrap: 'nowrap' }}>
					<span className="small muted">intervalo</span>
					<div style={{ width: 160 }}><SliderView control={speed} label="Intervalo entre gerações" /></div>
				</div>
				<span className="badge">geração {generationValue}</span>
				<span className="badge" data-tone="success">{latestPopulation ?? 0} vivas</span>
			</div>
			<div className="card" style={{ padding: 0, overflow: 'hidden' }}>
				<canvas ref={canvasReference} width={COLUMNS * CELL} height={ROWS * CELL} aria-label="Mundo do jogo da vida" style={{ width: '100%', display: 'block', cursor: 'crosshair', touchAction: 'none' }}
					onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); paintingReference.current = world.get(...cellAt(event)) === 1 ? 0 : 1; paint(event, paintingReference.current) }}
					onPointerMove={(event) => { if (paintingReference.current !== undefined) paint(event, paintingReference.current) }}
					onPointerUp={() => { paintingReference.current = undefined }} />
			</div>
			<div className="card"><h3>População por geração</h3><LineChart values={populationValues} height={90} minimum={0} smooth={false} /></div>
		</div>
	)
}
