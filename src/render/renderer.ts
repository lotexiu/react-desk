import type { TPoint } from '@lotexiu/typescript'
import { startCanvasLoop } from './loop'
import type { TCanvasLoop } from './loop'
import { PROGRAMS } from './programs/registry'
import type { TCanvasSize, TCostReport, TRenderMode, TWorkerRequest, TWorkerResponse } from './types'

const COLOR_POLL_MILLISECONDS = 500
const FALLBACK_COLOR = 'white'

export type TCanvasRendererOptions = {
	readonly container: HTMLElement
	readonly program: string
	readonly interactive: boolean
	readonly animated: boolean
	readonly onCost: (report: TCostReport & { readonly messagesSent: number }) => void
	readonly onMode: (mode: TRenderMode) => void
}

export type TCanvasRenderer = {
	readonly setAnimated: (value: boolean) => void
	readonly dispose: () => void
}

type TBackend = {
	readonly mode: TRenderMode
	readonly resize: (size: TCanvasSize) => void
	readonly pointer: (point: TPoint | undefined) => void
	readonly press: (point: TPoint) => void
	readonly color: (value: string) => void
	readonly animated: (value: boolean) => void
	readonly stop: () => void
}

export function supportsWorkerRendering(): boolean {
	return typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined' && 'transferControlToOffscreen' in HTMLCanvasElement.prototype
}

function createCanvas(container: HTMLElement): HTMLCanvasElement {
	const canvas = document.createElement('canvas')
	canvas.className = 'bg-canvas'
	canvas.setAttribute('aria-hidden', 'true')
	container.append(canvas)
	return canvas
}

function measure(container: HTMLElement): TCanvasSize {
	return { width: Math.max(1, container.clientWidth), height: Math.max(1, container.clientHeight) }
}

function startWorkerBackend(options: TCanvasRendererOptions, canvas: HTMLCanvasElement, onFailure: () => void): TBackend {
	const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
	let messagesSent = 0
	const send = (request: TWorkerRequest, transfer: Transferable[] = []) => {
		messagesSent += 1
		worker.postMessage(request, transfer)
	}
	worker.onmessage = (event: MessageEvent<TWorkerResponse>) => {
		if (event.data.kind === 'cost') options.onCost({ milliseconds: event.data.milliseconds, framesPerSecond: event.data.framesPerSecond, messagesSent })
		else onFailure()
	}
	worker.onerror = onFailure
	const offscreen = canvas.transferControlToOffscreen()
	send({ kind: 'start', canvas: offscreen, program: options.program, size: measure(options.container), animated: options.animated }, [offscreen])
	return {
		mode: 'worker',
		resize: (size) => send({ kind: 'resize', size }),
		pointer: (point) => send({ kind: 'pointer', point }),
		press: (point) => send({ kind: 'press', point }),
		color: (value) => send({ kind: 'color', value }),
		animated: (value) => send({ kind: 'animated', value }),
		stop: () => {
			send({ kind: 'stop' })
			worker.terminate()
		},
	}
}

function startMainBackend(options: TCanvasRendererOptions, canvas: HTMLCanvasElement): TBackend | undefined {
	const program = PROGRAMS.get(options.program)
	if (program === undefined) return undefined
	const loop: TCanvasLoop = startCanvasLoop({ canvas, program, size: measure(options.container), animated: options.animated, reportCost: (report) => options.onCost({ ...report, messagesSent: 0 }) })
	return { mode: 'main', resize: loop.resize, pointer: loop.pointer, press: loop.press, color: loop.color, animated: loop.animated, stop: loop.stop }
}

export function createCanvasRenderer(options: TCanvasRendererOptions): TCanvasRenderer {
	const { container } = options
	let canvas: HTMLCanvasElement | undefined
	let backend: TBackend | undefined
	let disposed = false

	const stopBackend = () => {
		backend?.stop()
		backend = undefined
		canvas?.remove()
		canvas = undefined
	}

	const startMain = () => {
		canvas = createCanvas(container)
		backend = startMainBackend(options, canvas)
		if (backend !== undefined) options.onMode(backend.mode)
	}

	const start = () => {
		if (supportsWorkerRendering()) {
			try {
				canvas = createCanvas(container)
				backend = startWorkerBackend(options, canvas, () => {
					if (disposed || backend?.mode !== 'worker') return
					stopBackend()
					startMain()
				})
				options.onMode(backend.mode)
				return
			} catch {
				stopBackend()
			}
		}
		startMain()
	}

	start()

	const observer = new ResizeObserver(() => backend?.resize(measure(container)))
	observer.observe(container)

	const locate = (event: PointerEvent): TPoint => {
		const bounds = container.getBoundingClientRect()
		return { x: event.clientX - bounds.left, y: event.clientY - bounds.top }
	}
	const handleMove = (event: PointerEvent) => backend?.pointer(locate(event))
	const handleDown = (event: PointerEvent) => backend?.press(locate(event))
	const handleLeave = () => backend?.pointer(undefined)
	let colorTimer = 0
	let lastColor = ''
	if (options.interactive) {
		window.addEventListener('pointermove', handleMove, { passive: true })
		window.addEventListener('pointerdown', handleDown, { passive: true })
		document.documentElement.addEventListener('pointerleave', handleLeave)
		const syncColor = () => {
			const color = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || FALLBACK_COLOR
			if (color === lastColor) return
			lastColor = color
			backend?.color(color)
		}
		syncColor()
		colorTimer = window.setInterval(syncColor, COLOR_POLL_MILLISECONDS)
	}

	return {
		setAnimated: (value) => backend?.animated(value),
		dispose: () => {
			disposed = true
			observer.disconnect()
			window.clearInterval(colorTimer)
			window.removeEventListener('pointermove', handleMove)
			window.removeEventListener('pointerdown', handleDown)
			document.documentElement.removeEventListener('pointerleave', handleLeave)
			stopBackend()
		},
	}
}
