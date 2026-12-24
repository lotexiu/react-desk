import type { ComponentType } from 'react'
import type { TAppDefinition } from '@lotexiu/atlas/core/types'
import { SearchLab } from './busca'
import { CalendarLab } from './calendario'
import { ConcurrencyLab } from './concorrencia'
import { SettingsLab } from './configuracoes'
import { ControlsLab } from './controles'
import { AppCreator } from './criador'
import { MoneyLab } from './dinheiro'
import { EqualizerLab } from './equalizador'
import { FeedbackLab } from './feedback'
import { RegistrationForm } from './formulario'
import { ChartGallery } from './graficos'
import { Help } from './help'
import { HistoryLab } from './historico'
import { WindowLab } from './janelas'
import { MaskLab } from './mascaras'
import { Monitor } from './monitor'
import { BrowserLab } from './navegador'
import { WallpaperLab } from './papel-de-parede'
import { ClockLab } from './relogio'
import { Themes } from './temas'
import { LifeLab } from './vida'
import { VirtualList } from './virtual'
import { MapViewer } from './visualizador'
import { Vitrine } from './vitrine'
import { FileExplorer } from './arquivos'
import { Notepad } from './bloco-de-notas'
import { LibraryBook } from './biblioteca'
import { Calculator } from './calculadora'
import { OrdersTable } from './tabela'
import { CameraApp } from './camera'
import { ImageViewer } from './imagens'
import { Terminal } from './terminal'
import { SampleWindow } from './janelas/sample-window'
import { UserAppWindow } from './criador/user-app-window'

const APP_COMPONENTS: Readonly<Record<string, ComponentType | undefined>> = {
	busca: SearchLab,
	calendario: CalendarLab,
	concorrencia: ConcurrencyLab,
	configuracoes: SettingsLab,
	controles: ControlsLab,
	criador: AppCreator,
	dinheiro: MoneyLab,
	equalizador: EqualizerLab,
	feedback: FeedbackLab,
	formulario: RegistrationForm,
	graficos: ChartGallery,
	ajuda: Help,
	historico: HistoryLab,
	janelas: WindowLab,
	mascaras: MaskLab,
	monitor: Monitor,
	navegador: BrowserLab,
	'papel-de-parede': WallpaperLab,
	relogio: ClockLab,
	temas: Themes,
	vida: LifeLab,
	'lista-virtual': VirtualList,
	visualizador: MapViewer,
	vitrine: Vitrine,
	arquivos: FileExplorer,
	'bloco-de-notas': Notepad,
	biblioteca: LibraryBook,
	calculadora: Calculator,
	tabela: OrdersTable,
	camera: CameraApp,
	imagens: ImageViewer,
	terminal: Terminal,
}

export function AppContent({ app }: { app: TAppDefinition }) {
	const Content = APP_COMPONENTS[app.id]
	if (Content !== undefined) return <Content />
	return app.category === 'meus' ? <UserAppWindow id={app.id} /> : <SampleWindow />
}
