import { CanvasLayer } from '../../render/CanvasLayer'

export function TerminalBackground() {
	return <CanvasLayer program="background:terminal" layer="background" className="canvas-fill" style={{ opacity: 0.55 }} />
}
