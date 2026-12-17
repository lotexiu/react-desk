import { analogPrototype, prototypeLevel } from './analog'
import { hasGain } from './kinds'
import { LIMITS, clamp } from './limits'
import type { TBand } from './types'

export const frequencyRange = (count: number) => Array.from({ length: count }, (_unused, index) => LIMITS.frequency.minimum * (LIMITS.frequency.maximum / LIMITS.frequency.minimum) ** (index / (count - 1)))

const PEAK_FREQUENCIES = frequencyRange(300)
const NEWTON_ROUNDS = 3
const PROBE_GAIN = 6
const FLAT_SLOPE_LIMIT = 0.05

export function activeBands(bands: readonly TBand[]): readonly TBand[] {
	const soloed = bands.some((band) => band.solo)
	return bands.filter((band) => band.type !== 'off' && !band.mute && (!soloed || band.solo))
}

export function responseOf(bands: readonly TBand[], frequencies: readonly number[]): number[] {
	const prototypes = bands.map(analogPrototype)
	return frequencies.map((frequency) => prototypes.reduce((total, prototype) => total + prototypeLevel(prototype, frequency), 0))
}

export const peakOf = (bands: readonly TBand[], preamp: number) => preamp + Math.max(...responseOf(bands, PEAK_FREQUENCIES))

export const headroomFor = (bands: readonly TBand[]) => clamp(-Math.ceil(Math.max(0, peakOf(bands, 0)) * 2) / 2, LIMITS.preamp) || 0

export function gainToReach(bands: readonly TBand[], index: number, level: number): number {
	const band = bands[index]
	if (!hasGain(band.type) || !activeBands(bands).includes(band)) return band.gain
	const others = activeBands(bands).filter((other) => other !== band)
	const rest = responseOf(others, [band.frequency])[0]
	const bandLevel = (gain: number) => responseOf([{ ...band, gain }], [band.frequency])[0]
	const slope = (bandLevel(PROBE_GAIN) - bandLevel(0)) / PROBE_GAIN
	if (Math.abs(slope) < FLAT_SLOPE_LIMIT) return band.gain
	let gain = band.gain
	for (let round = 0; round < NEWTON_ROUNDS; round++) gain = clamp(gain + (level - rest - bandLevel(gain)) / slope, LIMITS.gain)
	return Math.round(gain * 10) / 10
}
