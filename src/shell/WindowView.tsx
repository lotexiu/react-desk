import { Profiler, useRef, useState } from 'react'
import { CircleHelp, Info, Minus, Square, SquareStack, X } from 'lucide-react'
import { useReactive, useTracked, useWindowFrame } from '@lotexiu/react'
import type { TManagedWindow, TResizeDirection } from '@lotexiu/typescript'
import { currentWorkspace, desk, workspaceOf } from '../core/desk'
import { liveBlurLimit } from '../core/quality'
import type { TAppWindowData } from '../core/types'
import { openHelpTopic } from '../apps/help/state'
import { recordRender } from '../core/profiles'
import { deskTheme } from '../themes/engine'
import type { TStyleInfo } from '../themes/types'
import { GlassRim } from '../themes/glass/GlassRim'
import { glassRefracts } from '../themes/glass/support'
import { WindowInfo } from './WindowInfo'

const DIRECTIONS: readonly TResizeDirection[] = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw']
const ICON_SIZE = 14

export function WindowView({ managed }: { managed: TManagedWindow<TAppWindowData> }) {
	const { frame, id, data } = managed
	const rootReference = useRef<HTMLElement>(null)
	const parts = useWindowFrame(frame, rootReference)
	const rectangle = useReactive(frame.frame)
	const state = useReactive(frame.state)
	const active = useTracked(() => desk.active()?.id === id, [id])
	const layer = useTracked(() => desk.layerOf(id), [id])
	const windowsAbove = useTracked(() => desk.windows().filter((other) => other.id !== id && other.frame.state() !== 'minimized' && workspaceOf(other.id) === currentWorkspace() && desk.layerOf(other.id) > desk.layerOf(id)).length, [id])
	const away = useTracked(() => workspaceOf(id) !== currentWorkspace(), [id])
	const liveLimit = useReactive(liveBlurLimit)
	const live = windowsAbove < liveLimit
	const { app } = data
	const styleName = useReactive(deskTheme.style).name
	const { Frame } = useReactive(deskTheme.components) as TStyleInfo
	const adjustments = useReactive(deskTheme.activeAdjustments)
	const refracting = glassRefracts && styleName === 'glass' && adjustments.refraction !== false && state === 'normal' && live && !away
	const [showInfo, setShowInfo] = useState(false)
	const Content = app.component
	const Icon = app.icon

	return (
		<>
		{refracting && <GlassRim windowId={id} x={rectangle.x} y={rectangle.y} width={rectangle.width} height={rectangle.height} layer={layer} />}
		<section
			ref={rootReference}
			{...parts.root}
			className="window"
			data-active={active ? '' : undefined}
			data-away={away ? '' : undefined}
			data-lod={live ? 'live' : 'flat'}
			data-framed={Frame === undefined ? undefined : ''}
			style={{ translate: `${rectangle.x}px ${rectangle.y}px`, width: rectangle.width, height: rectangle.height, zIndex: layer + 1 }}
			onPointerDownCapture={() => {
				if (!active) desk.focus(id)
			}}
		>
			{Frame !== undefined && <Frame width={rectangle.width} height={rectangle.height} seed={id} />}
			<i className="window-sheen" aria-hidden />
			<header {...parts.titlebar} className="titlebar" onDoubleClick={(event) => {
				if ((event.target as Element).closest('button') === null) frame.toggleMaximize()
			}}>
				<span {...parts.title} className="window-title">
					<Icon size={16} aria-hidden />
					{app.title}
				</span>
				<span className="window-buttons">
					<button className="window-button" aria-label="O que esta janela usa" title="O que esta janela usa" aria-pressed={showInfo} onClick={() => setShowInfo(!showInfo)}>
						<Info size={ICON_SIZE} aria-hidden />
					</button>
					<button className="window-button" aria-label="Ajuda desta janela" title="Ajuda desta janela" onClick={() => openHelpTopic(app.helpTopic)}>
						<CircleHelp size={ICON_SIZE} aria-hidden />
					</button>
					<button className="window-button" aria-label="Minimizar" title="Minimizar" onClick={() => frame.minimize()}>
						<Minus size={ICON_SIZE} aria-hidden />
					</button>
					<button className="window-button" aria-label={state === 'maximized' ? 'Restaurar' : 'Maximizar'} title={state === 'maximized' ? 'Restaurar' : 'Maximizar'} onClick={() => frame.toggleMaximize()}>
						{state === 'maximized' ? <SquareStack size={ICON_SIZE} aria-hidden /> : <Square size={ICON_SIZE} aria-hidden />}
					</button>
					<button className="window-button" data-kind="close" aria-label="Fechar" title="Fechar" onClick={() => desk.close(id)}>
						<X size={ICON_SIZE} aria-hidden />
					</button>
				</span>
			</header>
			<div className="window-body">
				<Profiler id={app.id} onRender={(_, __, actualDuration) => recordRender(app.id, actualDuration)}>
					<Content />
				</Profiler>
			</div>
			{showInfo && <WindowInfo app={app} />}
			{DIRECTIONS.map((direction) => (
				<i key={direction} {...parts.handles[direction]} />
			))}
		</section>
		</>
	)
}
