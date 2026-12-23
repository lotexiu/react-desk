import { useMemo } from 'react'
import { Moon, Palette, Sparkles, Sun, Monitor } from 'lucide-react'
import { RadioGroup } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import type { TManagedWindow } from '@lotexiu/typescript'
import type { TAppWindowData } from '@lotexiu/atlas/core/types'
import { openContextMenu } from '@lotexiu/atlas/core/context-menu'
import { WORKSPACES, currentWorkspace, desk, moveToWorkspace, openApp, windowWorkspaces, windowsHere, workspaceOf } from '@lotexiu/atlas/core/desk'
import { framesPerSecond } from '@lotexiu/atlas/core/metrics'
import { liveBlurLimit } from '@lotexiu/atlas/core/quality'
import { PANEL_FLOAT_MARGIN, panelAlignment, panelAutoHide, panelFitContent, panelFloating, panelFrameRate, panelLabels, panelPosition, panelSize, panelThickness } from '@lotexiu/atlas/core/panel'
import type { TPanelPosition } from '@lotexiu/atlas/core/panel'
import { EFFECT_CHOICE_BY_ID, cycleEffect, mouseEffect } from '@lotexiu/atlas/effects/registry'
import { deskTheme } from '@lotexiu/atlas/themes/engine'
import { APP_BY_ID } from '@lotexiu/atlas/apps/registry'
import { RadioGroupView } from '../ui/controls'
import { ClockPopup } from './ClockPopup'
import { NotificationBell } from './Notifications'
import { StartMenu } from './StartMenu'
import { AppIcon } from '../ui/app-icon'

function FrameRate() {
	const latest = useReactive(framesPerSecond.latest)
	return <span title="Quadros por segundo">{latest === undefined ? '—' : Math.round(latest)} fps</span>
}

function openById(appId: string): void {
	const app = APP_BY_ID.get(appId)
	if (app !== undefined) openApp(app)
}

function showDesktop(): void {
	const windows = windowsHere()
	const anyVisible = windows.some((managed) => managed.frame.state() !== 'minimized')
	for (const managed of windows) {
		if (anyVisible) managed.frame.minimize()
		else managed.frame.restore()
	}
}

function TaskButton({ managed, active, showLabel }: { managed: TManagedWindow<TAppWindowData>; active: boolean; showLabel: boolean }) {
	const state = useReactive(managed.frame.state)
	return (
		<button
			type="button"
			className="task"
			title={managed.data.app.title}
			data-active={active ? '' : undefined}
			data-minimized={state === 'minimized' ? '' : undefined}
			onClick={() => desk.toggle(managed.id)}
			onContextMenu={(event) => openContextMenu(event, [
				{ label: 'Minimizar', run: () => managed.frame.minimize() },
				{ label: 'Maximizar / restaurar', run: () => { desk.focus(managed.id); managed.frame.toggleMaximize() } },
				...WORKSPACES.filter((workspace) => workspace !== workspaceOf(managed.id)).map((workspace) => ({ label: `Mover para a área ${workspace}`, run: () => moveToWorkspace(managed.id, workspace) })),
				{ label: 'Fechar', run: () => desk.close(managed.id) },
			])}
		>
			<AppIcon name={managed.data.app.icon} />
			{showLabel && <span>{managed.data.app.title}</span>}
		</button>
	)
}

export function Taskbar() {
	const windows = useReactive(desk.windows)
	const active = useReactive(desk.active)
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
	const workspace = useReactive(currentWorkspace)
	const assignments = useReactive(windowWorkspaces)
	const pager = useMemo(() => new RadioGroup<string, string>({ items: WORKSPACES, label: (key) => key, value: currentWorkspace }), [])
	const stableOrder = windows.filter((managed) => (assignments.get(managed.id) ?? WORKSPACES[0]) === workspace).sort((left, right) => left.id.localeCompare(right.id))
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
			onContextMenu={(event) => openContextMenu(event, [
				{ label: 'Configurar painel…', run: () => openById('configuracoes') },
				{ label: 'Mostrar a área de trabalho', run: showDesktop },
				{ label: floating ? 'Encostar na borda' : 'Deixar flutuante', run: () => panelFloating.set(!floating) },
				{ label: alignment === 'center' ? 'Alinhar ao início' : 'Centralizar', run: () => panelAlignment.set(alignment === 'center' ? 'start' : 'center') },
				{ label: autoHide ? 'Sempre visível' : 'Ocultar automaticamente', run: () => panelAutoHide.set(!autoHide) },
				{ label: 'Monitor de recursos', run: () => openById('monitor') },
			])}
		>
			<div className="taskbar-content">
				<StartMenu position={position} />
				<div className="taskbar-tasks">
					{stableOrder.map((managed) => (
						<TaskButton key={managed.id} managed={managed} active={active?.id === managed.id} showLabel={labels && !vertical} />
					))}
				</div>
				<div className="taskbar-tray">
					<div className="taskbar-workspaces" title="Áreas de trabalho">
						<RadioGroupView control={pager} />
					</div>
					{showFrameRate && <FrameRate />}
					<button type="button" className="btn" data-icon aria-label="Trocar efeito do mouse" title={`Efeito do mouse: ${EFFECT_CHOICE_BY_ID.get(effect)?.label ?? 'nenhum'}`} data-kind={effect === 'none' ? undefined : 'primary'} onClick={cycleEffect}>
						<Sparkles size={16} aria-hidden />
					</button>
					<button type="button" className="btn" data-icon aria-label="Abrir temas" title="Temas" onClick={() => openById('temas')}>
						<Palette size={16} aria-hidden />
					</button>
					<button type="button" className="btn" data-icon aria-label={mode === 'dark' ? 'Usar modo claro' : 'Usar modo escuro'} title="Claro / escuro" onClick={() => deskTheme.mode.set(mode === 'dark' ? 'light' : 'dark')}>
						{mode === 'dark' ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />}
					</button>
					<NotificationBell position={position} />
					<ClockPopup position={position} />
					<button type="button" className="btn" data-icon aria-label="Mostrar a área de trabalho" title="Mostrar a área de trabalho" onClick={showDesktop}>
						<Monitor size={16} aria-hidden />
					</button>
				</div>
			</div>
		</footer>
	)
}
