import { useEffect, useRef } from 'react'
import type { PointerEvent } from 'react'
import type { PanZoom } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { MAP_HEIGHT, MAP_WIDTH } from '@lotexiu/atlas/apps/visualizador/terrain'

const MINIMAP_WIDTH = 180
const MINIMAP_SCALE = MINIMAP_WIDTH / MAP_WIDTH

export function Minimap({ view, source }: { view: PanZoom; source: HTMLCanvasElement | null }) {
	const canvasReference = useRef<HTMLCanvasElement>(null)
	const current = useReactive(view.value)
	const viewport = useReactive(view.viewportSize)
	useEffect(() => {
		const target = canvasReference.current
		if (target === null || source === null) return
		target.getContext('2d')!.drawImage(source, 0, 0, target.width, target.height)
	})
	const visible = viewport === undefined
		? undefined
		: { left: -current.x / current.scale * MINIMAP_SCALE, top: -current.y / current.scale * MINIMAP_SCALE, width: viewport.width / current.scale * MINIMAP_SCALE, height: viewport.height / current.scale * MINIMAP_SCALE }
	const centerOn = (event: PointerEvent<HTMLDivElement>) => {
		if (viewport === undefined || event.buttons === 0) return
		const bounds = event.currentTarget.getBoundingClientRect()
		const contentX = (event.clientX - bounds.left) / MINIMAP_SCALE
		const contentY = (event.clientY - bounds.top) / MINIMAP_SCALE
		view.set({ x: viewport.width / 2 - contentX * current.scale, y: viewport.height / 2 - contentY * current.scale, scale: current.scale })
	}
	return (
		<div role="img" aria-label="Minimapa" style={{ position: 'absolute', right: 12, bottom: 12, width: MINIMAP_WIDTH, height: MAP_HEIGHT * MINIMAP_SCALE, border: 'var(--border-width) solid var(--outline)', borderRadius: 'var(--radius)', overflow: 'hidden', background: 'var(--surface)', touchAction: 'none', cursor: 'crosshair' }} onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); centerOn(event) }} onPointerMove={centerOn}>
			<canvas ref={canvasReference} width={MINIMAP_WIDTH} height={MAP_HEIGHT * MINIMAP_SCALE} style={{ display: 'block' }} />
			{visible !== undefined && <div style={{ position: 'absolute', ...visible, border: '2px solid var(--accent)', background: 'var(--accent-soft)', boxSizing: 'border-box' }} />}
		</div>
	)
}
