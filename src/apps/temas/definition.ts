import { Palette } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { Themes } from './index'

export const temasApp: TAppDefinition = {
	id: 'temas',
	title: 'Temas',
	summary: 'Seis estilos visuais, modo claro e escuro, cor de destaque, contraste e ajustes gerados por Form.',
	category: 'aparencia',
	icon: Palette,
	size: { width: 780, height: 640 },
	libraries: ['Theme', 'ThemeStyle', 'Form', 'CssVariableUtils'],
	helpTopic: 'temas',
	component: Themes,
}
