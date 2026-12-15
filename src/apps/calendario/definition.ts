import { CalendarDays } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { CalendarLab } from './index'

export const calendarioApp: TAppDefinition = {
	id: 'calendario',
	title: 'Calendário',
	summary: 'Grade de mês, intervalo de datas e contas de calendário exatas.',
	category: 'dados',
	icon: CalendarDays,
	size: { width: 820, height: 600 },
	libraries: ['CalendarUtils', 'PlainDate'],
	helpTopic: 'modulos',
	component: CalendarLab,
}
