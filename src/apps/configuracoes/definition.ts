import { Settings } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { SettingsLab } from './index'

export const configuracoesApp: TAppDefinition = {
	id: 'configuracoes',
	title: 'Configurações',
	summary: 'Painel como o do KDE (posição, altura, flutuante, centralizado, ocultar), cursor e tela de bloqueio.',
	category: 'sistema',
	icon: Settings,
	size: { width: 980, height: 620 },
	libraries: ['RadioGroup', 'Slider', 'Switch', 'signal', 'computed'],
	helpTopic: 'headless',
	component: SettingsLab,
}
