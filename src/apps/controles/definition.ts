import { SlidersHorizontal } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { ControlsLab } from './index'

export const controlesApp: TAppDefinition = {
	id: 'controles',
	title: 'Controles',
	summary: 'Todos os controles headless funcionando de verdade, com os atributos aria ao vivo.',
	category: 'controles',
	icon: SlidersHorizontal,
	size: { width: 880, height: 620 },
	libraries: ['Switch', 'Checkbox', 'RadioGroup', 'Slider', 'Select', 'Combobox', 'Listbox', 'Tabs', 'Menu', 'Pagination', 'Dialog', 'Popover', 'TextField'],
	helpTopic: 'headless',
	component: ControlsLab,
}
