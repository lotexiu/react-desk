import { BookOpen } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { Help } from './index'

export const ajudaApp: TAppDefinition = {
	id: 'ajuda',
	title: 'Ajuda',
	summary: 'Assuntos explicados, com busca, exemplos de código e atalhos para abrir cada demonstração.',
	category: 'ajuda',
	icon: BookOpen,
	size: { width: 760, height: 560 },
	libraries: ['StringUtils', 'signal'],
	helpTopic: 'inicio',
	component: Help,
}
