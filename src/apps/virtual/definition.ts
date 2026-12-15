import { Rows3 } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { VirtualList } from './index'

export const virtualApp: TAppDefinition = {
	id: 'lista-virtual',
	title: 'Lista virtual',
	summary: 'Um milhão de linhas rolando suave: só o que aparece existe no DOM.',
	category: 'dados',
	icon: Rows3,
	size: { width: 640, height: 560 },
	libraries: ['Virtualizer', 'ScrollUtils', 'Slider'],
	helpTopic: 'virtualizacao',
	component: VirtualList,
}
