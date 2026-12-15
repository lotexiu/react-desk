import type { TPoint } from '@lotexiu/typescript'
import type { TCanvasContext, TCanvasProgram, TCostReport, TCanvasRuntime, TCanvasSize, TCanvasSource } from './types'

const MILLISECONDS_PER_SECOND = 1000
const COST_REPORT_MILLISECONDS = 500
const MAXIMUM_DELTA_SECONDS = 0.05
const FRAME_PACING_TOLERANCE_MILLISECONDS = 1

export type TCanvasLoop = {
	readonly resize: (size: TCanvasSize) => void
	readonly pointer: (point: TPoint | undefined) => void
	readonly press: (point: TPoint) => void
	readonly color: (value: string) => void
	readonly animated: (value: boolean) => void
	readonly stop: () => void
}

export type TCanvasLoopOptions = {
	readonly canvas: TCanvasSource
	readonly program: TCanvasProgram
	readonly size: TCanvasSize
	readonly animated: boolean
	readonly reportCost: (report: TCostReport) => void
}

export function startCanvasLoop(options: TCanvasLoopOptions): TCanvasLoop {
	const { canvas, program, reportCost } = options
	const scale = program.scale ?? 1
	const frameInterval = program.framesPerSecond === undefined ? 0 : MILLISECONDS_PER_SECOND / program.framesPerSecond
	const context = (canvas as HTMLCanvasElement).getContext('2d') as TCanvasContext | null
	if (context === null) throw new Error('Canvas 2D indisponível')
	let runtime: TCanvasRuntime | undefined
	let pointer: TPoint | undefined
	let previousPointer: TPoint | undefined
	let color = 'white'
	let animated = options.animated
	let stopped = false
	let handle = 0
	let started = 0
	let previousFrame = 0
	let costSum = 0
	let costFrames = 0
	let costWindowStart = 0

	const applySize = (size: TCanvasSize) => {
		canvas.width = Math.max(1, Math.floor(size.width * scale))
		canvas.height = Math.max(1, Math.floor(size.height * scale))
		runtime = program.create({ width: canvas.width, height: canvas.height })
	}

	const scaled = (point: TPoint): TPoint => ({ x: point.x * scale, y: point.y * scale })

	const draw = (now: number) => {
		if (runtime === undefined) return
		const deltaSeconds = Math.min((now - previousFrame) / MILLISECONDS_PER_SECOND, MAXIMUM_DELTA_SECONDS)
		previousFrame = now
		const drawStart = performance.now()
		if (program.keepsPreviousFrame !== true) context.clearRect(0, 0, canvas.width, canvas.height)
		runtime.frame({ context, width: canvas.width, height: canvas.height, seconds: (now - started) / MILLISECONDS_PER_SECOND, deltaSeconds, pointer, color })
		costSum += performance.now() - drawStart
		costFrames += 1
		if (now - costWindowStart >= COST_REPORT_MILLISECONDS) {
			reportCost({ milliseconds: costSum / costFrames, framesPerSecond: (costFrames * MILLISECONDS_PER_SECOND) / (now - costWindowStart) })
			costSum = 0
			costFrames = 0
			costWindowStart = now
		}
	}

	const tick = (now: number) => {
		if (stopped) return
		if (!animated || now - previousFrame >= frameInterval - FRAME_PACING_TOLERANCE_MILLISECONDS) draw(now)
		if (animated) handle = requestAnimationFrame(tick)
	}

	const schedule = () => {
		cancelAnimationFrame(handle)
		handle = requestAnimationFrame(tick)
	}

	applySize(options.size)
	started = performance.now()
	previousFrame = started
	costWindowStart = started
	schedule()

	return {
		resize: (size) => {
			applySize(size)
			if (!animated) schedule()
		},
		pointer: (point) => {
			if (point === undefined) {
				pointer = undefined
				previousPointer = undefined
				return
			}
			pointer = scaled(point)
			runtime?.pointerMove?.(pointer, previousPointer)
			previousPointer = pointer
		},
		press: (point) => runtime?.pointerDown?.(scaled(point)),
		color: (value) => {
			color = value
		},
		animated: (value) => {
			animated = value
			if (value) schedule()
		},
		stop: () => {
			stopped = true
			cancelAnimationFrame(handle)
		},
	}
}
