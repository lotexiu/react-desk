import type { TBand } from './types'

type TCoefficients = readonly [number, number, number]
type TSection = readonly [numerator: TCoefficients, denominator: TCoefficients]

export type TAnalogPrototype = { readonly referenceFrequency: number; readonly sections: readonly TSection[] }

const HIGHEST_EDGE_FREQUENCY = 23500
const NYQUIST_SHARE = 0.49
const MINIMUM_RATIO = 1e-6

const scaled = (coefficients: TCoefficients, factor: number): TCoefficients => [coefficients[0] * factor, coefficients[1] * factor, coefficients[2] * factor]

export function analogPrototype(band: TBand): TAnalogPrototype {
	const sections: TSection[] = []
	const add = (numerator: TCoefficients, denominator: TCoefficients) => sections.push([numerator, denominator])
	const { type, quality, slope } = band
	const linearGain = 10 ** (band.gain / 20)
	const damping = 2 / (1 + quality)
	let lowerEdge = band.frequency
	let upperEdge = band.frequency
	if (type === 'bandpass' || type === 'ladderpass' || type === 'ladderrejection') {
		const half = 2 ** (band.width / 2)
		lowerEdge = band.frequency / half
		upperEdge = Math.min(band.frequency * half, HIGHEST_EDGE_FREQUENCY)
	}
	const edgeRatio = lowerEdge / upperEdge
	if (type === 'lowpass' || type === 'highpass') {
		for (let index = 0; index < slope; index++) add(type === 'lowpass' ? [1, 0, 0] : [0, 0, 1], [1, damping, 1])
	}
	if (type === 'bell' || type === 'resonance') {
		const stageGain = linearGain ** (1 / slope)
		const angle = Math.atan(stageGain)
		const bellDamping = type === 'bell' ? (2 * (1 / stageGain + stageGain)) / (1 + (2 * quality) / slope) : damping
		for (let index = 0; index < slope; index++) add([1, bellDamping * Math.sin(angle), 1], [1, bellDamping * Math.cos(angle), 1])
	}
	if (type === 'lowshelf' || type === 'highshelf') {
		const shelfGain = Math.sqrt(linearGain)
		const stageGain = shelfGain ** (1 / (2 * slope))
		for (let index = 0; index < slope; index++) {
			let numerator: TCoefficients = [stageGain, damping, 1 / stageGain]
			let denominator: TCoefficients = [1 / stageGain, damping, stageGain]
			if (type === 'highshelf') [numerator, denominator] = [denominator, numerator]
			if (index === 0) numerator = scaled(numerator, shelfGain)
			add(numerator, denominator)
		}
	}
	if (type === 'notch') add([1, 0, 1], [1, damping, 1])
	if (type === 'allpass') add([1, -damping, 1], [1, damping, 1])
	if (type === 'bandpass') {
		if (slope & 1) add([0, 1, 0], [1, 1 + edgeRatio, edgeRatio])
		for (let index = slope & 1; index < slope; index += 2) {
			add([1, 0, 0], [1, damping, 1])
			add([0, 0, 1], [1, damping * edgeRatio, edgeRatio * edgeRatio])
		}
	}
	if (type === 'ladderpass' || type === 'ladderrejection') {
		const rejection = type === 'ladderrejection'
		const innerGain = Math.sqrt(rejection ? 1 / linearGain : linearGain)
		const outerGain = Math.sqrt(rejection ? linearGain : 1 / linearGain)
		const innerStage = innerGain ** (1 / (2 * slope))
		const outerStage = outerGain ** (1 / (2 * slope))
		for (let index = 0; index < slope; index++) {
			const stage = rejection ? outerStage : innerStage
			const stageGain = rejection ? outerGain : innerGain
			let numerator: TCoefficients = [stage, damping, 1 / stage]
			let denominator: TCoefficients = [1 / stage, damping, stage]
			if (!rejection) [numerator, denominator] = [denominator, numerator]
			if (index === 0) numerator = scaled(numerator, stageGain)
			add(numerator, denominator)
			let upperNumerator: TCoefficients = [1 / outerStage, damping * edgeRatio, edgeRatio * edgeRatio * outerStage]
			const upperDenominator: TCoefficients = [outerStage, damping * edgeRatio, (edgeRatio * edgeRatio) / outerStage]
			if (index === 0) upperNumerator = scaled(upperNumerator, outerGain)
			add(upperNumerator, upperDenominator)
		}
	}
	return { referenceFrequency: lowerEdge, sections }
}

export function prototypeLevel({ referenceFrequency, sections }: TAnalogPrototype, frequency: number): number {
	const ratio = frequency / referenceFrequency
	const squared = ratio * ratio
	let level = 0
	for (const [numerator, denominator] of sections) {
		const upper = Math.hypot(numerator[0] - numerator[2] * squared, numerator[1] * ratio)
		const lower = Math.hypot(denominator[0] - denominator[2] * squared, denominator[1] * ratio)
		level += 20 * Math.log10(Math.max(upper / lower, MINIMUM_RATIO))
	}
	return level
}

function bilinear(numerator: TCoefficients, denominator: TCoefficients, warp: number): [readonly number[], readonly number[]] {
	const firstOrder = !numerator[2] && !denominator[2]
	const transform = (coefficients: TCoefficients): readonly number[] =>
		firstOrder
			? [coefficients[0] + coefficients[1] * warp, coefficients[0] - coefficients[1] * warp]
			: [coefficients[0] + coefficients[1] * warp + coefficients[2] * warp * warp, 2 * coefficients[0] - 2 * coefficients[2] * warp * warp, coefficients[0] - coefficients[1] * warp + coefficients[2] * warp * warp]
	return [transform(numerator), transform(denominator)]
}

export function digitalSections(bands: readonly TBand[], sampleRate: number): number[][] {
	const result: number[][] = []
	for (const band of bands) {
		const { referenceFrequency, sections } = analogPrototype(band)
		const warp = 1 / Math.tan((Math.PI * Math.min(referenceFrequency, sampleRate * NYQUIST_SHARE)) / sampleRate)
		for (const [numerator, denominator] of sections) {
			const [feedforward, feedback] = bilinear(numerator, denominator, warp)
			const lead = feedback[0]
			result.push([feedforward[0] / lead, feedforward[1] / lead, (feedforward[2] ?? 0) / lead, feedback[1] / lead, (feedback[2] ?? 0) / lead])
		}
	}
	return result
}
