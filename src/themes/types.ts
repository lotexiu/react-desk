import type { ComponentType } from 'react'
import type { TColor, TPresetRole, TPresetTones, TThemeMode } from '@lotexiu/typescript'

export type TFrameProps = {
	readonly width: number
	readonly height: number
	readonly seed: string
}

export type TStyleContext = {
	readonly mode: TThemeMode
	readonly animated: boolean
	readonly roundness: number
	readonly color: (role: TPresetRole, alpha?: number) => string
	readonly roles: Readonly<Record<TPresetRole, TColor>>
}

export type TStyleSpec = {
	readonly id: string
	readonly label: string
	readonly description: string
	readonly inspiration: string
	readonly seed: string
	readonly neutralChroma: number
	readonly tones: TPresetTones
	readonly decorate: (context: TStyleContext) => Readonly<Record<string, string>>
	readonly Background?: ComponentType
	readonly Frame?: ComponentType<TFrameProps>
}

export type TStyleInfo = {
	readonly id: string
	readonly label: string
	readonly description: string
	readonly inspiration: string
	readonly Background?: ComponentType
	readonly Frame?: ComponentType<TFrameProps>
}
