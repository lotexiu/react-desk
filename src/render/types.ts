import type { TPoint } from '@lotexiu/typescript'

export type TCanvasContext = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D

export type TCanvasSource = HTMLCanvasElement | OffscreenCanvas

export type TCanvasSize = { readonly width: number; readonly height: number }

export type TCanvasFrame = {
	readonly context: TCanvasContext
	readonly width: number
	readonly height: number
	readonly seconds: number
	readonly deltaSeconds: number
	readonly pointer: TPoint | undefined
	readonly color: string
}

export type TCanvasRuntime = {
	readonly frame: (frame: TCanvasFrame) => void
	readonly pointerMove?: (point: TPoint, previous: TPoint | undefined) => void
	readonly pointerDown?: (point: TPoint) => void
}

export type TCanvasProgram = {
	readonly create: (size: TCanvasSize) => TCanvasRuntime
	readonly scale?: number
	readonly framesPerSecond?: number
	readonly keepsPreviousFrame?: boolean
}

export type TRenderMode = 'worker' | 'main'

export type TWorkerRequest =
	| { readonly kind: 'start'; readonly canvas: OffscreenCanvas; readonly program: string; readonly size: TCanvasSize; readonly animated: boolean }
	| { readonly kind: 'resize'; readonly size: TCanvasSize }
	| { readonly kind: 'pointer'; readonly point: TPoint | undefined }
	| { readonly kind: 'press'; readonly point: TPoint }
	| { readonly kind: 'color'; readonly value: string }
	| { readonly kind: 'animated'; readonly value: boolean }
	| { readonly kind: 'stop' }

export type TCostReport = { readonly milliseconds: number; readonly framesPerSecond: number }

export type TWorkerResponse = ({ readonly kind: 'cost' } & TCostReport) | { readonly kind: 'failure'; readonly message: string }
