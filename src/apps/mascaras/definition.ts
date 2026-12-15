import { Hash } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { MaskLab } from './index'

export const mascarasApp: TAppDefinition = {
	id: 'mascaras',
	title: 'Máscaras',
	summary: 'Telefone, CPF, hora, cartão, dinheiro e data: digite e veja texto, dígitos e valor tipado.',
	category: 'controles',
	icon: Hash,
	size: { width: 780, height: 640 },
	libraries: ['Mask', 'TextField', 'cpf'],
	helpTopic: 'modulos',
	component: MaskLab,
}
