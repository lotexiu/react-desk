import { Code } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { AppCreator } from './index'

export const criadorApp: TAppDefinition = {
	id: 'criador',
	title: 'Criador de apps',
	summary: 'Escreva um app em HTML, CSS e JavaScript, veja rodando e salve no menu iniciar.',
	category: 'meus',
	icon: Code,
	size: { width: 980, height: 660 },
	libraries: ['Language', 'TypescriptLang', 'Tabs', 'TextField', 'Select', 'signal'],
	helpTopic: 'criador',
	component: AppCreator,
}
