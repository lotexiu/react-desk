import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { mountCanvasLayer } from '@lotexiu/atlas/render/canvas-layer'

export type TCanvasLayerProps = {
	readonly program: string
	readonly layer: 'background' | 'effect'
	readonly className?: string
	readonly style?: CSSProperties
	readonly interactive?: boolean
}

export function CanvasLayer({ program, layer, className, style, interactive = false }: TCanvasLayerProps) {
	const containerReference = useRef<HTMLDivElement>(null)
	useEffect(() => (containerReference.current === null ? undefined : mountCanvasLayer(containerReference.current, { program, layer, interactive })), [program, layer, interactive])
	return <div ref={containerReference} className={className ?? 'canvas-layer'} style={style} />
}
