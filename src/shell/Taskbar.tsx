import { useEffect, useMemo, useRef } from 'react'
import { GalleryVerticalEnd, Moon, Palette, Sparkles, Sun, Monitor } from 'lucide-react'
import { RadioGroup } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import type { TManagedWindow } from '@lotexiu/typescript'
import type { TAppWindowData } from '@lotexiu/atlas/core/types'
import { openContextMenu } from '@lotexiu/atlas/core/context-menu'
import { WORKSPACES, windowDesk } from '@lotexiu/atlas/core/desk'
import { openAppById, panelActions, windowActions } from '@lotexiu/atlas/shell/actions'
import { overviewDialog } from '@lotexiu/atlas/shell/overview'
import { connectTaskElement } from '@lotexiu/atlas/shell/task-element'
import { framesPerSecond } from '@lotexiu/atlas/core/metrics'
import { liveBlurLimit } from '@lotexiu/atlas/core/quality'
import { PANEL_FLOAT_MARGIN, panelAlignment, panelAutoHide, panelFitContent, panelFloating, panelFrameRate, panelLabels, panelPosition, panelSize, panelThickness } from '@lotexiu/atlas/core/panel'
import type { TPanelPosition } from '@lotexiu/atlas/core/panel'
import { EFFECT_CHOICE_BY_ID, cycleEffect, mouseEffect } from '@lotexiu/atlas/effects/registry'
import { deskTheme, toggleMode } from '@lotexiu/atlas/themes/engine'
import { RadioGroupView } from '../ui/controls'
import { ClockPopup } from './ClockPopup'
import { NotificationBell } from './Notifications'
import { QuickSettings } from './QuickSettings'
import { StartMenu } from './StartMenu'
import { AppIcon } from '../ui/app-icon'

function FrameRate() {
	const latest = useReactive(framesPerSecond.latest)
	return <span title="Quadros por segundo">{latest === undefined ? '—' : Math.round(latest)} fps</span>
}

function TaskButton({ managed, active, showLabel }: { managed: TManagedWindow<TAppWindowData>; active: boolean; showLabel: boolean }) {
	const state = useReactive(managed.frame.state)
	const buttonReference = useRef<HTMLButtonElement>(null)
	useEffect(() => (buttonReference.current === null ? undefined : connectTaskElement(buttonReference.current, managed)), [managed])
	return (
		<button
			ref={buttonReference}
			type="button"
			className="task"
			title={managed.data.app.title}
			data-active={active ? '' : undefined}
			data-minimized={state === 'minimized' ? '' : undefined}
			onClick={() => windowDesk.toggle(managed.id)}
			onContextMenu={(event) => openContextMenu(event, windowActions(managed))}
		>
			<AppIcon name={managed.data.app.icon} />
			{showLabel && <span>{managed.data.app.title}</span>}
		</button>
	)
}

export function Taskbar() {
	const windows = useReactive(windowDesk.tasksHere)
	const active = useReactive(windowDesk.active)
	const mode = useReactive(deskTheme.mode)
	const effect = useReactive(mouseEffect)
	const position = useReactive(panelPosition) as TPanelPosition
	const size = useReactive(panelSize)
	const floating = useReactive(panelFloating)
	const fitContent = useReactive(panelFitContent)
	const autoHide = useReactive(panelAutoHide)
	const alignment = useReactive(panelAlignment)
	const labels = useReactive(panelLabels)
	const showFrameRate = useReactive(panelFrameRate)
	const liveLimit = useReactive(liveBlurLimit)
	const pager = useMemo(() => new RadioGroup<string, string>({ items: WORKSPACES, label: (key) => key, value: windowDesk.workspace }), [])
	const vertical = position === 'left' || position === 'right'
	const thickness = panelThickness(position, size)

	return (
		<footer
			className="taskbar"
			role="toolbar"
			aria-label="Barra de tarefas"
			data-position={position}
			data-floating={floating ? '' : undefined}
			data-fit={fitContent ? '' : undefined}
			data-autohide={autoHide ? '' : undefined}
			data-align={alignment}
			data-lod={liveLimit > 0 ? 'live' : 'flat'}
			style={{ ...(vertical ? { width: thickness } : { height: thickness }), ['--panel-margin' as string]: `${floating ? PANEL_FLOAT_MARGIN : 0}px` }}
			onContextMenu={(event) => openContextMenu(event, panelActions())}
		>
			<div className="taskbar-content">
				<StartMenu position={position} />
				<div className="taskbar-tasks">
					{windows.map((managed) => (
						<TaskButton key={managed.id} managed={managed} active={active?.id === managed.id} showLabel={labels && !vertical} />
					))}
				</div>
				<div className="taskbar-tray">
					<div className="taskbar-workspaces" title="Áreas de trabalho">
						<RadioGroupView control={pager} />
					</div>
					{showFrameRate && <FrameRate />}
					<button type="button" className="btn" data-icon aria-label="Visão geral das janelas" title="Visão geral das janelas (Alt + W)" onClick={() => overviewDialog.show()}>
						<GalleryVerticalEnd size={16} aria-hidden />
					</button>
					<button type="button" className="btn" data-icon aria-label="Trocar efeito do mouse" title={`Efeito do mouse: ${EFFECT_CHOICE_BY_ID.get(effect)?.label ?? 'nenhum'}`} data-kind={effect === 'none' ? undefined : 'primary'} onClick={cycleEffect}>
						<Sparkles size={16} aria-hidden />
					</button>
					<button type="button" className="btn" data-icon aria-label="Abrir temas" title="Temas" onClick={() => openAppById('temas')}>
						<Palette size={16} aria-hidden />
					</button>
					<button type="button" className="btn" data-icon aria-label={mode === 'dark' ? 'Usar modo claro' : 'Usar modo escuro'} title="Claro / escuro" onClick={() => toggleMode()}>
						{mode === 'dark' ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />}
					</button>
					<NotificationBell position={position} />
					<QuickSettings position={position} />
					<ClockPopup position={position} />
					<button type="button" className="btn" data-icon aria-label="Mostrar a área de trabalho" title="Mostrar a área de trabalho" onClick={() => windowDesk.toggleDesktop()}>
						<Monitor size={16} aria-hidden />
					</button>
				</div>
			</div>
		</footer>
	)
}
