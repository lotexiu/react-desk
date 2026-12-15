import { ChartLine } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { ChartGallery } from './index'

export const graficosApp: TAppDefinition = {
	id: 'graficos',
	title: 'Gráficos',
	summary: 'Galeria de gráficos desenhados só com escalas, caminhos, molas e séries das libs.',
	category: 'dados',
	icon: ChartLine,
	size: { width: 940, height: 640 },
	libraries: ['LinearScale', 'PathBuilder', 'Series', 'Spring', 'Tween', 'ValueNoise', 'Random'],
	helpTopic: 'graficos',
	component: ChartGallery,
}
