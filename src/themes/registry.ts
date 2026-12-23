import type { ComponentType } from 'react'
import type { TFrameProps } from '@lotexiu/atlas/themes/types'
import { AuroraBackground } from './backgrounds/aurora'
import { TerminalBackground } from './backgrounds/terminal'
import { PaperBackground, NeonBackground, BrutalBackground, RetroBackground } from './backgrounds/css-backgrounds'
import { OceanBackground } from './backgrounds/ocean'
import { SpaceBackground } from './backgrounds/space'
import { SakuraBackground } from './backgrounds/sakura'
import { ClayBackground, PixelBackground, BlueprintBackground } from './backgrounds/drawing-backgrounds'
import { GlassBackground } from './backgrounds/glass'
import { SketchBackground } from './backgrounds/sketch'
import { CutoutBackground } from './backgrounds/cutout'
import { CutoutFrame } from './frames/cutout-frame'
import { SketchFrame } from './frames/sketch-frame'

export const BACKGROUNDS: Readonly<Record<string, ComponentType>> = {
	aurora: AuroraBackground,
	terminal: TerminalBackground,
	paper: PaperBackground,
	neon: NeonBackground,
	brutal: BrutalBackground,
	retro: RetroBackground,
	ocean: OceanBackground,
	space: SpaceBackground,
	sakura: SakuraBackground,
	clay: ClayBackground,
	pixel: PixelBackground,
	blueprint: BlueprintBackground,
	glass: GlassBackground,
	sketch: SketchBackground,
	cutout: CutoutBackground,
}

export const FRAMES: Readonly<Record<string, ComponentType<TFrameProps>>> = {
	cutout: CutoutFrame,
	sketch: SketchFrame,
}
