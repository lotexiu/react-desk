import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { useReactive } from '@lotexiu/react'
import { deskTheme } from '../themes/engine'
import { reportRender } from '../core/threads'
import { createCanvasRenderer } from './renderer'
import type { TCanvasRenderer } from './renderer'

export type TCanvasLayerProps = {
	readonly program: string
	readonly layer: 'background' | 'effect'
	readonly className?: string
	readonly style?: CSSProperties
	readonly interactive?: boolean
}

export function CanvasLayer({ program, layer, className, style, interactive = false }: TCanvasLayerProps) {
	const adjustments = useReactive(deskTheme.activeAdjustments)
	const animated = adjustments.animated !== false
	const containerReference = useRef<HTMLDivElement>(null)
	const rendererReference = useRef<TCanvasRenderer | undefined>(undefined)
	const animatedReference = useRef(animated)

	useEffect(() => {
		animatedReference.current = animated
		rendererReference.current?.setAnimated(animated)
	}, [animated])

	useEffect(() => {
		const container = containerReference.current
		if (container === null) return
		const renderer = createCanvasRenderer({
			container,
			program,
			interactive,
			animated: animatedReference.current,
			onCost: (report) => reportRender.cost(layer, report),
			onMode: (mode) => {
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
