import { useMemo, useState } from 'react'
import { LayoutGrid, Lock, MessageSquarePlus, Settings } from 'lucide-react'
import { Popover, StringUtils } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { openContextMenu } from '@lotexiu/atlas/core/context-menu'
import { openAnotherWindow, openApp } from '@lotexiu/atlas/core/desk'
import { anotherWindowActions } from '@lotexiu/atlas/shell/actions'
import { lockScreen } from '@lotexiu/atlas/core/lock'
import type { TPanelPosition } from '@lotexiu/atlas/core/panel'
import { addShortcut } from '@lotexiu/atlas/core/shortcuts'
import { CATEGORY_LABELS } from '@lotexiu/atlas/core/types'
import type { TAppDefinition } from '@lotexiu/atlas/core/types'
import { deskArea } from '@lotexiu/atlas/core/viewport'
import { APP_BY_ID, appList } from '@lotexiu/atlas/apps/registry'
import { PopoverView } from '../ui/overlay-controls'
import { AppIcon } from '../ui/app-icon'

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
			<div className="row">
				<button type="button" className="btn" data-size="small" onClick={() => launchById('configuracoes')}><Settings size={14} aria-hidden /> Configurações</button>
				<button type="button" className="btn" data-size="small" onClick={() => launchById('feedback')}><MessageSquarePlus size={14} aria-hidden /> Feedback</button>
				<button type="button" className="btn" data-size="small" onClick={() => { close(); lockScreen() }}><Lock size={14} aria-hidden /> Bloquear</button>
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
