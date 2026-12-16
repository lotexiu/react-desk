import { AudioLines } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { EqualizerLab } from './index'

export const equalizadorApp: TAppDefinition = {
	id: 'equalizador',
	title: 'Equalizador',
	summary: 'Equalizador paramétrico com curva arrastável e espectro ao vivo do som original e do processado.',
	category: 'dados',
	icon: AudioLines,
	size: { width: 1100, height: 720 },
	libraries: ['BiquadUtils', 'LogScale', 'LinearScale', 'PathBuilder', 'Random', 'FileUtils', 'Disclosure', 'Select', 'Slider', 'Switch', 'Tabs', 'TextField'],
	helpTopic: 'equalizador',
	component: EqualizerLab,
}
