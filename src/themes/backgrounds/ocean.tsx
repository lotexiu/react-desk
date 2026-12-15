import { CanvasLayer } from '../../render/CanvasLayer'

export function OceanBackground() {
	return <CanvasLayer program="background:ocean" layer="background" className="canvas-fill" />
}
