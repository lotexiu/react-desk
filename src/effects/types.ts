import type { TPoint } from '@lotexiu/typescript'

export type TEffectContext = {
	readonly context: CanvasRenderingContext2D
	readonly width: number
	readonly height: number
	readonly seconds: number
	readonly deltaSeconds: number
	readonly pointer: TPoint | undefined
	readonly color: string
}

export type TEffectRuntime = {
	readonly pointerMove: (point: TPoint, previous: TPoint | undefined) => void
	readonly pointerDown: (point: TPoint) => void
	readonly frame: (frame: TEffectContext) => void
}

export type TEffectDefinition = {
	readonly id: string
	readonly label: string
	readonly description: string
	readonly libraries: readonly string[]
	readonly create: (size: { width: number; height: number }) => TEffectRuntime
}
