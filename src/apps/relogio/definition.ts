import { Timer } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { ClockLab } from './index'

export const relogioApp: TAppDefinition = {
	id: 'relogio',
	title: 'Relógio e cronômetro',
	summary: 'Relógio analógico desenhado com caminhos e um cronômetro de voltas.',
	category: 'dados',
	icon: Timer,
	size: { width: 760, height: 560 },
	libraries: ['StopWatch', 'PathBuilder', 'signal'],
	helpTopic: 'modulos',
	component: ClockLab,
}
