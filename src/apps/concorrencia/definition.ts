import { Workflow } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { ConcurrencyLab } from './index'

export const concorrenciaApp: TAppDefinition = {
	id: 'concorrencia',
	title: 'Concorrência',
	summary: 'Semáforo e fila de prioridade: veja quem roda, quem espera e por quê.',
	category: 'sistema',
	icon: Workflow,
	size: { width: 820, height: 640 },
	libraries: ['Semaphore', 'Mutex', 'PriorityQueue', 'Slider'],
	helpTopic: 'modulos',
	component: ConcurrencyLab,
}
