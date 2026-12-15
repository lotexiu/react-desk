import { TextSearch } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { SearchLab } from './index'

export const buscaApp: TAppDefinition = {
	id: 'busca',
	title: 'Busca em texto',
	summary: 'Várias palavras procuradas de uma vez, sem acento, com destaque no texto.',
	category: 'dados',
	icon: TextSearch,
	size: { width: 760, height: 600 },
	libraries: ['AhoCorasick', 'StringUtils'],
	helpTopic: 'modulos',
	component: SearchLab,
}
