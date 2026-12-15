import { CanvasLayer } from '../../render/CanvasLayer'

export function GlassBackground() {
	return (
		<div className="bg-glass">
			<CanvasLayer program="background:glass" layer="background" className="canvas-fill" interactive />
		</div>
	)
}
