import { ColorUtils, PALETTES_TYPES, PaletteFactory, ThemeStyle } from '@lotexiu/typescript'
import type { TColor, TRoleRules, TRoleTone } from '@lotexiu/typescript'
import type { TStyleInfo, TStyleSpec, TTonePair } from './types'

const ROUNDNESS_PIXELS = 8
const COMPACT_GAP = 8
const COMFORTABLE_GAP = 14

function tone([dark, light]: TTonePair, reach = 10): TRoleTone {
	return ({ mode, contrast }) => (mode === 'dark' ? dark + contrast * reach * (dark < 50 ? -1 : 1) : light + contrast * reach * (light < 50 ? 1 : -1))
}

function createRoles(spec: TStyleSpec) {
	const { tones } = spec
	return {
		background: { palette: 'neutral', tone: tone(tones.background) },
		surface: { palette: 'neutral', tone: tone(tones.surface) },
		raised: { palette: 'neutral', tone: tone(tones.raised) },
		outline: { palette: 'neutral', tone: tone(tones.outline, 30) },
		accent: { palette: 'accent', tone: tone(tones.accent, 6) },
		onBackground: { palette: 'neutral', tone: tone(tones.onBackground, 24), on: 'background', min: 4.5 },
		onSurface: { palette: 'neutral', tone: tone(tones.onSurface, 24), on: 'surface', min: 4.5 },
		muted: { palette: 'neutral', tone: tone(tones.muted, 18), on: 'surface', min: 3 },
		onAccent: { palette: 'accent', tone: { dark: 8, light: 100 }, on: 'accent', min: 4.5 },
		danger: { palette: 'danger', tone: { dark: 62, light: 48 } },
		success: { palette: 'success', tone: { dark: 62, light: 36 } },
		warning: { palette: 'warning', tone: { dark: 70, light: 42 } },
	} as const satisfies TRoleRules<'neutral' | 'accent' | 'danger' | 'success' | 'warning'>
}

function createPalettes(spec: TStyleSpec) {
	return new PaletteFactory({
		seeds: { accent: { label: 'Cor de destaque', default: spec.seed } },
		palettes: {
			accent: ({ seeds }) => seeds.accent,
			neutral: ({ seeds }) => seeds.accent.neutral(spec.neutralChroma, 'neutral'),
			danger: () => PALETTES_TYPES.Basic.CRIMSON,
			success: () => PALETTES_TYPES.Basic.PURE_GREEN,
			warning: () => PALETTES_TYPES.Basic.GOLDEN,
		},
	})
}

const ADJUSTMENTS = {
	roundness: { kind: 'range', label: 'Arredondamento', default: 1, min: 0, max: 2, step: 0.25 },
	density: {
		kind: 'choice',
		label: 'Densidade',
		default: 'comfortable',
		options: ['compact', 'comfortable'],
		optionLabels: { compact: 'Compacta', comfortable: 'Confortável' },
		control: 'radio',
	},
	animated: { kind: 'toggle', label: 'Animações e fundo animado', default: true },
	refraction: { kind: 'toggle', label: 'Refração e aberração cromática (vidro)', default: true },
} as const

function createDeskStyle(spec: TStyleSpec) {
	const factory = createPalettes(spec)
	const info: TStyleInfo = { id: spec.id, label: spec.label, description: spec.description, inspiration: spec.inspiration, Background: spec.Background }
	const style = new ThemeStyle({
		name: spec.id,
		palettes: factory.build(),
		roles: createRoles(spec),
		components: info,
		adjustments: ADJUSTMENTS,
		tokens: ({ mode, roles, adjustments }) => {
			const color = (role: string, alpha = 1) => ColorUtils.withAlpha((roles as Record<string, TColor>)[role], alpha).toString()
			const context = { mode, animated: adjustments.animated, roundness: adjustments.roundness, color, roles: roles as Record<string, TColor> }
			const decorated = spec.decorate(context)
			const blur = String(decorated.blur ?? '0px')
			return {
				bg: color('background'),
				surface: color('surface'),
				raised: color('raised'),
				outline: color('outline'),
				text: color('onSurface'),
				'text-on-background': color('onBackground'),
				muted: color('muted'),
				accent: color('accent'),
				'accent-soft': color('accent', 0.16),
				'on-accent': color('onAccent'),
				danger: color('danger'),
				success: color('success'),
				warning: color('warning'),
				radius: `${Math.round(ROUNDNESS_PIXELS * adjustments.roundness)}px`,
				gap: `${adjustments.density === 'compact' ? COMPACT_GAP : COMFORTABLE_GAP}px`,
				'motion-duration': adjustments.animated ? '180ms' : '0ms',
				...decorated,
				'backdrop-blur': blur === '0px' ? 'none' : `blur(${blur})`,
			}
		},
	})
	return { style, factory }
}

export { createDeskStyle, ADJUSTMENTS }
