import { AudioLines } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { EqualizerLab } from './index'

export const equalizadorApp: TAppDefinition = {
	id: 'equalizador',
	title: 'Equalizador',
	summary: 'Equalizador paramétrico com curva arrastável e espectro ao vivo do som original e do processado.',
	category: 'dados',
	icon: AudioLines,
	size: { width: 900, height: 680 },
	libraries: ['BiquadUtils', 'LogScale', 'LinearScale', 'PathBuilder', 'Random', 'Select', 'Slider', 'Switch'],
	helpTopic: 'equalizador',
	component: EqualizerLab,
}
