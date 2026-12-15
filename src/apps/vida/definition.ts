import { Grid3x3 } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { LifeLab } from './index'

export const vidaApp: TAppDefinition = {
	id: 'vida',
	title: 'Jogo da vida',
	summary: 'Células que nascem e morrem numa grade Matrix, com gráfico da população.',
	category: 'dados',
	icon: Grid3x3,
	size: { width: 760, height: 700 },
	libraries: ['Matrix', 'Series', 'Random', 'signal'],
	helpTopic: 'modulos',
	component: LifeLab,
}
