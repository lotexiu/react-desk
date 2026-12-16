import { BIQUAD_TYPES, computed, signal, writable } from '@lotexiu/typescript'
import type { TBiquadFilter, TBiquadType } from '@lotexiu/typescript'
import { isBetween, isBoolean, persistedSignal } from '../../core/persisted'
import { DEFAULT_PRESET, PRESETS } from './presets'

export type TBand = Required<TBiquadFilter>

export const LIMITS = {
	frequency: { minimum: 20, maximum: 20000 },
	gain: { minimum: -18, maximum: 18 },
	quality: { minimum: 0.2, maximum: 12 },
	preamp: { minimum: -18, maximum: 6 },
	bands: 16,
} as const

const clamp = (value: number, { minimum, maximum }: { readonly minimum: number; readonly maximum: number }) => Math.min(maximum, Math.max(minimum, value))

const isBand = (stored: unknown): boolean => {
	const band = stored as Partial<TBand> | null
	return typeof band === 'object' && band !== null && BIQUAD_TYPES.includes(band.type as TBiquadType) && [band.frequency, band.gain, band.quality].every((value) => Number.isFinite(value))
}

const isBandList = (stored: unknown): boolean => Array.isArray(stored) && stored.length > 0 && stored.length <= LIMITS.bands && stored.every(isBand)

export const equalizerBands = persistedSignal<readonly TBand[]>('atlas.equalizer.bands', PRESETS[DEFAULT_PRESET].bands, isBandList)
export const equalizerPreamp = persistedSignal('atlas.equalizer.preamp', 0, isBetween(LIMITS.preamp.minimum, LIMITS.preamp.maximum))
export const equalizerEnabled = persistedSignal('atlas.equalizer.enabled', true, isBoolean)
export const equalizerChosenBand = signal(0)

export const equalizerSelected = computed(() => Math.min(equalizerChosenBand(), equalizerBands().length - 1))

export function updateBand(index: number, changes: Partial<TBand>) {
	equalizerBands.set(
		equalizerBands().map((band, position) => {
			if (position !== index) return band
			const next = { ...band, ...changes }
			return {
				type: next.type,
				frequency: Math.round(clamp(next.frequency, LIMITS.frequency)),
				gain: Math.round(clamp(next.gain, LIMITS.gain) * 10) / 10,
				quality: Math.round(clamp(next.quality, LIMITS.quality) * 100) / 100,
			}
		}),
	)
}

export function addBand(frequency: number, gain: number) {
	const bands = equalizerBands()
	if (bands.length >= LIMITS.bands) return
	equalizerBands.set([...bands, { type: 'peaking', frequency, gain, quality: 1.4 }])
	equalizerChosenBand.set(bands.length)
	updateBand(bands.length, {})
}

export function removeBand(index: number) {
	const bands = equalizerBands()
	if (bands.length <= 1) return
	equalizerBands.set(bands.filter((_band, position) => position !== index))
	equalizerChosenBand.set(Math.max(0, index - 1))
}

const selectedBand = () => equalizerBands()[equalizerSelected()]

const selectedField = <Field extends keyof TBand>(field: Field) => writable<TBand[Field]>(() => selectedBand()[field], (value) => updateBand(equalizerSelected(), { [field]: value }))

export const selectedType = selectedField('type')
export const selectedGain = selectedField('gain')
export const selectedQuality = selectedField('quality')

const octaves = Math.log2(LIMITS.frequency.maximum / LIMITS.frequency.minimum)

export const selectedPitch = writable<number>(
	() => Math.log2(selectedBand().frequency / LIMITS.frequency.minimum) / octaves,
	(ratio) => updateBand(equalizerSelected(), { frequency: LIMITS.frequency.minimum * 2 ** (ratio * octaves) }),
)

export const selectedPreset = writable<string | undefined>(
	() => Object.keys(PRESETS).find((key) => JSON.stringify(PRESETS[key].bands) === JSON.stringify(equalizerBands())),
	(key) => {
		if (key !== undefined) equalizerBands.set(PRESETS[key].bands)
	},
)

export const formatFrequency = (frequency: number) => (frequency < 1000 ? `${Math.round(frequency)} Hz` : `${Math.round(frequency / 100) / 10} kHz`)

export const frequencyOfPitch = (ratio: number) => LIMITS.frequency.minimum * 2 ** (ratio * octaves)
