import type { TBiquadFilter, TBiquadType } from '@lotexiu/typescript'

type TBand = Required<TBiquadFilter>

const band = (type: TBiquadType, frequency: number, gain = 0, quality = 0.71): TBand => ({ type, frequency, gain, quality })

const peak = (frequency: number, gain: number) => band('peaking', frequency, gain, 1.4)

const OCTAVES = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000]

const graphic = (gains: readonly number[]): readonly TBand[] => OCTAVES.map((frequency, index) => peak(frequency, gains[index]))

export const PRESETS: Readonly<Record<string, { readonly label: string; readonly bands: readonly TBand[] }>> = {
	flat: { label: 'Plano', bands: graphic([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]) },
	rock: { label: 'Rock', bands: graphic([4, 3, 2, 0, -1, -1, 1, 3, 4, 4]) },
	electronic: { label: 'Eletrônica', bands: graphic([5, 4, 1, 0, -2, 0, 1, 1, 4, 5]) },
	bass: { label: 'Mais grave', bands: graphic([6, 5, 3, 1, 0, 0, 0, 0, 0, 0]) },
	voice: { label: 'Voz mais clara', bands: [band('highpass', 90), peak(300, -3), peak(3500, 3), band('highshelf', 8000, 2)] },
	radio: { label: 'Rádio antigo', bands: [band('highpass', 450, 0, 0.9), peak(1600, 5), band('lowpass', 3200, 0, 0.9)] },
	wall: { label: 'Atrás da parede', bands: [band('lowpass', 600), band('lowshelf', 120, 3)] },
}

export const DEFAULT_PRESET = 'rock'
