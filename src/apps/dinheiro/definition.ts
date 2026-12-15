import { Coins } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { MoneyLab } from './index'

export const dinheiroApp: TAppDefinition = {
	id: 'dinheiro',
	title: 'Dinheiro exato',
	summary: 'Uma nota fiscal calculada com Decimal ao lado do mesmo cálculo com Number.',
	category: 'dados',
	icon: Coins,
	size: { width: 720, height: 640 },
	libraries: ['Decimal'],
	helpTopic: 'modulos',
	component: MoneyLab,
}
