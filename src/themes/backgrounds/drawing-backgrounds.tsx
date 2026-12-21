import { CanvasLayer } from '../../render/CanvasLayer'

export function BlueprintBackground() {
	return (
		<div className="bg-blueprint">
			<CanvasLayer program="background:blueprint" layer="background" className="canvas-fill" />
		</div>
	)
}

export function PixelBackground() {
	return <div className="bg-pixel" />
}

export function ClayBackground() {
	return <div className="bg-clay" />
}
