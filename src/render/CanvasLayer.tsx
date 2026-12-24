import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { CanvasUtils } from '@lotexiu/dom'
import type { TCanvasMount } from '@lotexiu/dom'
import { useReactive } from '@lotexiu/react'
import { deskTheme } from '@lotexiu/atlas/themes/engine'
import { reportRender } from '@lotexiu/atlas/core/threads'
import { PROGRAMS } from '@lotexiu/atlas/render/programs/registry'
import { backdropPace } from '@lotexiu/atlas/render/backdrop-pace'
import { createRenderWorker } from '@lotexiu/atlas/render/create-worker'

export type TCanvasLayerProps = {
	readonly program: string
	readonly layer: 'background' | 'effect'
	readonly className?: string
	readonly style?: CSSProperties
	readonly interactive?: boolean
}

export function CanvasLayer({ program, layer, className, style, interactive = false }: TCanvasLayerProps) {
	const adjustments = useReactive(deskTheme.activeAdjustments)
	const mode = useReactive(deskTheme.mode)
	const pace = useReactive(backdropPace)
	const paceReference = useRef(pace)
	const animated = adjustments.animated !== false
	const containerReference = useRef<HTMLDivElement>(null)
	const rendererReference = useRef<TCanvasMount | undefined>(undefined)
	const animatedReference = useRef(animated)
	const modeReference = useRef(mode)

	useEffect(() => {
		animatedReference.current = animated
		rendererReference.current?.setAnimated(animated)
	}, [animated])

	useEffect(() => {
		modeReference.current = mode
		rendererReference.current?.setSettings({ mode })
	}, [mode])

	useEffect(() => {
		paceReference.current = pace
		if (layer === 'background') rendererReference.current?.setPace(pace)
	}, [layer, pace])

	useEffect(() => {
		const container = containerReference.current
		if (container === null) return
		const renderer = CanvasUtils.mount({
			container,
			program,
			createWorker: createRenderWorker,
			fallback: PROGRAMS.get(program),
			interactive,
			animated: animatedReference.current,
			settings: { mode: modeReference.current },
			pace: layer === 'background' ? paceReference.current : undefined,
			onReport: (report) => reportRender.cost(layer, report),
			onThread: (mode) => {
				container.dataset.render = mode
				reportRender.start(layer, program, mode)
			},
		})
		rendererReference.current = renderer
		return () => {
			renderer.dispose()
			rendererReference.current = undefined
			reportRender.stop(layer)
		}
	}, [program, layer, interactive])

	return <div ref={containerReference} className={className ?? 'canvas-layer'} style={style} />
}
