import type { ComponentType } from 'react'
import type { TColor, TThemeMode } from '@lotexiu/typescript'

export type TTonePair = readonly [dark: number, light: number]

export type TStyleContext = {
	readonly mode: TThemeMode
	readonly animated: boolean
	readonly roundness: number
	readonly color: (role: string, alpha?: number) => string
	readonly roles: Readonly<Record<string, TColor>>
}

export type TStyleSpec = {
	readonly id: string
	readonly label: string
	readonly description: string
	readonly inspiration: string
	readonly seed: string
	readonly neutralChroma: number
	readonly tones: {
		readonly background: TTonePair
		readonly surface: TTonePair
		readonly raised: TTonePair
		readonly outline: TTonePair
		readonly accent: TTonePair
		readonly onBackground: TTonePair
		readonly onSurface: TTonePair
		readonly muted: TTonePair
	}
	readonly decorate: (context: TStyleContext) => Readonly<Record<string, string>>
	readonly Background?: ComponentType
}

export type TStyleInfo = {
	readonly id: string
	readonly label: string
	readonly description: string
	readonly inspiration: string
	readonly Background?: ComponentType
}
