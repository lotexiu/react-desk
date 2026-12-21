import { Activity } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { Monitor } from './index'

export const monitorApp: TAppDefinition = {
	id: 'monitor',
	title: 'Monitor de recursos',
	summary: 'Quadros por segundo, custo de cada janela, fundo e efeito, memória e a velocidade de cada parte da lib.',
	category: 'sistema',
	icon: Activity,
	size: { width: 880, height: 660 },
	libraries: ['Series', 'LinearScale', 'PathBuilder', 'Tabs'],
	helpTopic: 'monitor',
	component: Monitor,
}
