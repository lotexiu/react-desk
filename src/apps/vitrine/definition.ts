import { LayoutGrid } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { Vitrine } from './index'

export const vitrineApp: TAppDefinition = {
	id: 'vitrine',
	title: 'Vitrine',
	summary: 'Catálogo de todos os exemplos.',
	category: 'ajuda',
	icon: LayoutGrid,
	size: { width: 860, height: 600 },
	libraries: ['StringUtils', 'PathBuilder', 'ValueNoise'],
	helpTopic: 'inicio',
	component: Vitrine,
}
