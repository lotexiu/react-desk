import { FormInput } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { RegistrationForm } from './index'

export const formularioApp: TAppDefinition = {
	id: 'formulario',
	title: 'Formulário',
	summary: 'Um formulário completo gerado a partir de definições, com máscaras e validação.',
	category: 'controles',
	icon: FormInput,
	size: { width: 860, height: 640 },
	libraries: ['Form', 'TextField', 'Mask', 'Slider', 'RadioGroup', 'Select'],
	helpTopic: 'formularios',
	component: RegistrationForm,
}
