export type TBandKind = 'off' | 'bell' | 'highpass' | 'highshelf' | 'lowpass' | 'lowshelf' | 'notch' | 'resonance' | 'allpass' | 'bandpass' | 'ladderpass' | 'ladderrejection'

export type TBandControl = 'frequency' | 'gain' | 'quality' | 'width'

export type TBandKindInfo = { readonly label: string; readonly presetName: string; readonly controls: readonly TBandControl[] }

export const BAND_KINDS: Readonly<Record<TBandKind, TBandKindInfo>> = {
	off: { label: 'Desligado', presetName: 'Off', controls: [] },
	bell: { label: 'Bell', presetName: 'Bell', controls: ['frequency', 'gain', 'quality'] },
	highpass: { label: 'High-pass', presetName: 'Hi-pass', controls: ['frequency', 'quality'] },
	highshelf: { label: 'High-shelf', presetName: 'Hi-shelf', controls: ['frequency', 'gain', 'quality'] },
	lowpass: { label: 'Low-pass', presetName: 'Lo-pass', controls: ['frequency', 'quality'] },
	lowshelf: { label: 'Low-shelf', presetName: 'Lo-shelf', controls: ['frequency', 'gain', 'quality'] },
	notch: { label: 'Notch', presetName: 'Notch', controls: ['frequency', 'quality'] },
	resonance: { label: 'Resonance', presetName: 'Resonance', controls: ['frequency', 'gain', 'quality'] },
	allpass: { label: 'Allpass', presetName: 'Allpass', controls: ['frequency'] },
	bandpass: { label: 'Bandpass', presetName: 'Bandpass', controls: ['frequency', 'quality', 'width'] },
	ladderpass: { label: 'Ladder-pass', presetName: 'Ladder-pass', controls: ['frequency', 'gain', 'quality', 'width'] },
	ladderrejection: { label: 'Ladder-rejection', presetName: 'Ladder-rej', controls: ['frequency', 'gain', 'quality', 'width'] },
}

export const BAND_KIND_KEYS = Object.keys(BAND_KINDS) as TBandKind[]

export const usesControl = (kind: TBandKind, control: TBandControl) => BAND_KINDS[kind].controls.includes(control)

export const hasGain = (kind: TBandKind) => usesControl(kind, 'gain')

export const hasSlope = (kind: TBandKind) => kind !== 'off' && kind !== 'notch' && kind !== 'allpass'

export const kindFromPresetName = (presetName: unknown): TBandKind => BAND_KIND_KEYS.find((kind) => BAND_KINDS[kind].presetName === presetName) ?? 'off'
