import { useMemo, useState } from 'react'
import { LayoutGrid, MessageSquarePlus, Power, Settings } from 'lucide-react'
import { Popover, StringUtils } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { openContextMenu } from '@lotexiu/atlas/core/context-menu'
import { openAnotherWindow, openApp } from '@lotexiu/atlas/core/desk'
import { anotherWindowActions } from '@lotexiu/atlas/shell/actions'
import { openPowerMenu } from '@lotexiu/atlas/shell/power-menu'
import type { TPanelPosition } from '@lotexiu/atlas/core/panel'
import { addShortcut } from '@lotexiu/atlas/core/shortcuts'
import { CATEGORY_LABELS } from '@lotexiu/atlas/core/types'
import type { TAppDefinition } from '@lotexiu/atlas/core/types'
import { deskArea } from '@lotexiu/atlas/core/viewport'
import { APP_BY_ID, appList } from '@lotexiu/atlas/apps/registry'
import { PopoverView } from '../ui/overlay-controls'
import { AppIcon } from '../ui/app-icon'
import { AccountName, Avatar } from '../ui/avatar'

const PLACEMENTS = { bottom: 'top-start', top: 'bottom-start', left: 'right-start', right: 'left-start' } as const

const normalize = (text: string) => StringUtils.noAccent(text).toLowerCase()

function StartMenuContent({ close }: { close: () => void }) {
	const [query, setQuery] = useState('')
	const words = normalize(query).split(' ')
	const visible = useReactive(appList).filter((app) => words.every((word) => normalize(`${app.title} ${app.summary} ${CATEGORY_LABELS[app.category]}`).includes(word)))
	const categories = [...new Set(visible.map((app) => app.category))]

	const launch = (app: TAppDefinition) => {
		close()
		openApp(app)
	}
	const launchById = (appId: string) => {
		const app = APP_BY_ID.get(appId)
		if (app !== undefined) launch(app)
	}

	return (
		<div className="start-menu">
			<input className="field" autoFocus placeholder="Buscar aplicativos" aria-label="Buscar aplicativos" value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && visible[0] !== undefined) launch(visible[0]) }} />
			<div className="start-menu-list">
				{categories.map((category) => (
					<div key={category}>
						<span className="small muted">{CATEGORY_LABELS[category]}</span>
						{visible.filter((app) => app.category === category).map((app) => {
							return (
								<button key={app.id} type="button" className="start-menu-item" onClick={() => launch(app)} onContextMenu={(event) => openContextMenu(event, [{ label: 'Abrir', run: () => launch(app) }, ...anotherWindowActions(app, () => { close(); openAnotherWindow(app) }), { label: 'Adicionar à área de trabalho', run: () => addShortcut({ appId: app.id, label: app.title }, deskArea()) }])}>
									<AppIcon name={app.icon} size={18} />
									<span>{app.title}</span>
								</button>
							)
						})}
					</div>
				))}
				{visible.length === 0 && <p className="muted small">Nada encontrado.</p>}
			</div>
			<div className="start-menu-foot">
				<button type="button" className="start-menu-person" title="Sua conta" onClick={() => launchById('configuracoes')}><Avatar /><AccountName /></button>
				<button type="button" className="btn" data-size="small" data-icon aria-label="Enviar feedback" title="Enviar feedback" onClick={() => launchById('feedback')}><MessageSquarePlus size={16} aria-hidden /></button>
				<button type="button" className="btn" data-size="small" data-icon aria-label="Configurações" title="Configurações" onClick={() => launchById('configuracoes')}><Settings size={16} aria-hidden /></button>
				<button type="button" className="btn power-menu-button" data-size="small" data-icon aria-label="Energia" title="Bloquear, sair, suspender, reiniciar ou desligar" aria-haspopup="menu" onClick={(event) => openPowerMenu(event.nativeEvent, close)}><Power size={16} aria-hidden /></button>
			</div>
		</div>
	)
}

export function StartMenu({ position }: { position: TPanelPosition }) {
	const control = useMemo(() => new Popover({ placement: PLACEMENTS[position], offset: 10 }), [position])
	return (
		<PopoverView control={control} triggerName="Menu de aplicativos" triggerClassName="btn start-button" triggerLabel={<LayoutGrid size={18} aria-hidden />}>
			<StartMenuContent close={control.hide} />
		</PopoverView>
	)
}
