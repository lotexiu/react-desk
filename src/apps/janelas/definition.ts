import { AppWindow } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { WindowLab } from './index'

export const janelasApp: TAppDefinition = {
	id: 'janelas',
	title: 'Janelas',
	summary: 'Arrastar, redimensionar, maximizar e empilhar: o WindowFrame e o WindowManager por dentro.',
	category: 'janelas',
	icon: AppWindow,
	size: { width: 760, height: 520 },
	libraries: ['WindowFrame', 'WindowManager', 'GestureUtils'],
	helpTopic: 'janelas',
	component: WindowLab,
}
