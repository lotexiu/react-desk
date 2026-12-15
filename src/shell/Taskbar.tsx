import { LayoutGrid, Moon, Palette, Sparkles, Sun } from 'lucide-react'
import { ticker } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { useMemo } from 'react'
import { desk, openApp } from '../core/desk'
import { framesPerSecond } from '../core/metrics'
import { EFFECT_CHOICE_BY_ID, cycleEffect, mouseEffect } from '../effects/registry'
import { deskTheme } from '../themes/engine'
import { APP_BY_ID } from '../apps/registry'

const clockFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

function Clock() {
	const clock = useMemo(() => ticker(1000, { autoStart: true }), [])
	useReactive(clock.count)
	return <span>{clockFormat.format(new Date())}</span>
}

function FrameRate() {
	const latest = useReactive(framesPerSecond.latest)
	return <span title="Quadros por segundo">{latest === undefined ? '— fps' : `${Math.round(latest)} fps`}</span>
}

export function Taskbar() {
	const windows = useReactive(desk.windows)
	const active = useReactive(desk.active)
	const mode = useReactive(deskTheme.mode)
	const effect = useReactive(mouseEffect)
	const stableOrder = [...windows].sort((left, right) => left.id.localeCompare(right.id))
	const gallery = APP_BY_ID.get('vitrine')
	const themes = APP_BY_ID.get('temas')

	return (
		<footer className="taskbar" role="toolbar" aria-label="Barra de tarefas">
			<button className="btn" data-kind="primary" onClick={() => gallery && openApp(gallery)}>
				<LayoutGrid size={16} aria-hidden /> Vitrine
			</button>
			<div className="taskbar-tasks">
				{stableOrder.map((managed) => {
					const Icon = managed.data.app.icon
					return (
						<button
							key={managed.id}
							className="task"
							data-active={active?.id === managed.id ? '' : undefined}
							data-minimized={managed.frame.state() === 'minimized' ? '' : undefined}
							onClick={() => desk.toggle(managed.id)}
						>
							<Icon size={16} aria-hidden />
							<span>{managed.data.app.title}</span>
						</button>
					)
				})}
			</div>
			<div className="taskbar-tray">
				<FrameRate />
				<button className="btn" data-icon aria-label="Trocar efeito do mouse" title={`Efeito do mouse: ${EFFECT_CHOICE_BY_ID.get(effect)?.label ?? 'nenhum'}`} data-kind={effect === 'none' ? undefined : 'primary'} onClick={cycleEffect}>
					<Sparkles size={16} aria-hidden />
				</button>
				<button className="btn" data-icon aria-label="Abrir temas" title="Temas" onClick={() => themes && openApp(themes)}>
					<Palette size={16} aria-hidden />
				</button>
				<button className="btn" data-icon aria-label={mode === 'dark' ? 'Usar modo claro' : 'Usar modo escuro'} title="Claro / escuro" onClick={() => deskTheme.mode.set(mode === 'dark' ? 'light' : 'dark')}>
					{mode === 'dark' ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />}
				</button>
				<Clock />
			</div>
		</footer>
	)
}
