import { Map as MapIcon } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { MapViewer } from './index'

export const visualizadorApp: TAppDefinition = {
	id: 'visualizador',
	title: 'Visualizador',
	summary: 'Mapa gerado por ruído fractal com zoom, arraste e minimapa: o PanZoom em uso.',
	category: 'dados',
	icon: MapIcon,
	size: { width: 900, height: 620 },
	libraries: ['PanZoom', 'GestureUtils.panZoom', 'ValueNoise', 'Random'],
	helpTopic: 'visualizador',
	component: MapViewer,
}
