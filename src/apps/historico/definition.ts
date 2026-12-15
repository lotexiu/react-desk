import { History } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { HistoryLab } from './index'

export const historicoApp: TAppDefinition = {
	id: 'historico',
	title: 'Histórico',
	summary: 'Desenhe formas e desfaça e refaça passo a passo com o ValueHistory.',
	category: 'dados',
	icon: History,
	size: { width: 640, height: 600 },
	libraries: ['ValueHistory', 'PathBuilder', 'Random'],
	helpTopic: 'modulos',
	component: HistoryLab,
}
