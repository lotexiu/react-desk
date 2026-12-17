import { hasGain } from './kinds'
import type { TBandKind } from './kinds'
import { LIMITS, clamp } from './limits'
import type { TBand } from './types'

const HIGHEST_EDGE_FREQUENCY = 23500
const DEFAULT_WIDTH = 4

export type TBiquadConversion = { readonly bands: readonly TBand[]; readonly approximated: number }

export const BIQUAD_KINDS: readonly TBandKind[] = ['off', 'bell', 'lowshelf', 'highshelf', 'lowpass', 'highpass', 'notch', 'allpass']

const withKind = (band: TBand, type: TBandKind, changes: Partial<TBand>): TBand => ({ ...band, type, width: DEFAULT_WIDTH, ...changes })

export function toBiquadBands(bands: readonly TBand[]): TBiquadConversion {
	const converted: TBand[] = []
	let approximated = 0
	for (const band of bands) {
		const halfWidth = 2 ** (band.width / 2)
		const lowerEdge = band.frequency / halfWidth
		const upperEdge = Math.min(band.frequency * halfWidth, HIGHEST_EDGE_FREQUENCY)
		const lowerFrequency = clamp(lowerEdge, LIMITS.storedFrequency)
		const upperFrequency = clamp(upperEdge, LIMITS.storedFrequency)
		const edgesFit = lowerFrequency === lowerEdge && upperFrequency === upperEdge
		if (band.type === 'resonance') {
			const stageGain = 10 ** (band.gain / band.slope / 20)
			const quality = (band.slope / 2) * ((1 / stageGain + stageGain) * (1 + band.quality) - 1)
			converted.push(withKind(band, 'bell', { quality: clamp(quality, LIMITS.quality) }))
		} else if (band.type === 'ladderpass') {
			converted.push(withKind(band, 'highshelf', { frequency: lowerFrequency }), withKind(band, 'highshelf', { frequency: upperFrequency, gain: -band.gain }))
			if (!edgesFit) approximated++
		} else if (band.type === 'ladderrejection') {
			converted.push(withKind(band, 'lowshelf', { frequency: lowerFrequency }), withKind(band, 'highshelf', { frequency: upperFrequency }))
			if (!edgesFit) approximated++
		} else if (band.type === 'bandpass') {
			converted.push(band)
			approximated++
		} else converted.push(band)
	}
	if (converted.length > LIMITS.bands) return { bands: converted.slice(0, LIMITS.bands), approximated: approximated + converted.length - LIMITS.bands }
	return { bands: converted, approximated }
}

const bellStageGain = (band: TBand) => 10 ** (band.gain / band.slope / 20)

export function biquadQuality(band: TBand): number {
	if (band.type === 'bell') {
		const stageGain = bellStageGain(band)
		return (Math.sqrt(stageGain) * (1 + (2 * band.quality) / band.slope)) / (2 * Math.sqrt(1 + stageGain * stageGain))
	}
	return (1 + band.quality) / 2
}

export function analogQuality(type: TBandKind, biquad: number, gain: number, slope: number): number {
	if (type === 'bell') {
		const stageGain = 10 ** (gain / slope / 20)
		return Math.max(0, (slope / 2) * ((2 * biquad * Math.sqrt(1 + stageGain * stageGain)) / Math.sqrt(stageGain) - 1))
	}
	return Math.max(0, 2 * biquad - 1)
}

export const needsQualityConversion = (type: TBandKind) => type !== 'off' && type !== 'allpass' && (hasGain(type) || type === 'lowpass' || type === 'highpass' || type === 'notch')
