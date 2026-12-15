import { Image } from 'lucide-react'
import type { TAppDefinition } from '../../core/types'
import { WallpaperLab } from './index'

export const papelDeParedeApp: TAppDefinition = {
	id: 'papel-de-parede',
	title: 'Papel de parede',
	summary: 'Imagem ou vídeo no fundo da mesa, com as cores do arquivo virando a paleta do estilo.',
	category: 'aparencia',
	icon: Image,
	size: { width: 760, height: 640 },
	libraries: ['ColorExtractionUtils', 'ImageUtils', 'Theme', 'Switch', 'Slider', 'RadioGroup'],
	helpTopic: 'temas',
	component: WallpaperLab,
}
