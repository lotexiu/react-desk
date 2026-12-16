import { MessageSquarePlus } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { FeedbackLab } from './index'

export const feedbackApp: TAppDefinition = {
	id: 'feedback',
	title: 'Enviar feedback',
	summary: 'Relate um problema ou sugira algo: a mesa monta a issue no GitHub, da vitrine ou das bibliotecas.',
	category: 'ajuda',
	icon: MessageSquarePlus,
	size: { width: 640, height: 620 },
	libraries: ['TextField', 'Select', 'Switch'],
	helpTopic: 'formularios',
	component: FeedbackLab,
}
