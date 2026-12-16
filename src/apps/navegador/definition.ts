import { Globe } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { BrowserLab } from './index'

export const navegadorApp: TAppDefinition = {
	id: 'navegador',
	title: 'Navegador',
	summary: 'Um navegador de mentira com abas, histórico e páginas que demonstram mais partes das bibliotecas.',
	category: 'dados',
	icon: Globe,
	size: { width: 860, height: 660 },
	libraries: ['Tabs', 'ValueHistory', 'TextField', 'KeyboardState', 'MouseState', 'PlainTime', 'Duration', 'IdUtils', '@lotexiu/br'],
	helpTopic: 'navegador',
	component: BrowserLab,
}
