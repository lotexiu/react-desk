import { PathBuilder } from '@lotexiu/typescript'

const COMPASS_CENTER = { x: 300, y: 300 }
const COMPASS_RINGS = [250, 190, 120, 60]

export function BlueprintBackground() {
	return (
		<div className="bg-blueprint">
			<svg className="bg-blueprint-drawing" viewBox="0 0 600 600" aria-hidden>
				{COMPASS_RINGS.map((radius, index) => (
					<path key={radius} d={PathBuilder.arc(COMPASS_CENTER, radius, 0, 359.9)} pathLength="1" style={{ animationDelay: `${index * 0.6}s` }} />
				))}
				<path d={PathBuilder.star(COMPASS_CENTER, 8, 250, 120)} pathLength="1" style={{ animationDelay: '2.4s' }} />
				<path d={PathBuilder.polygon([{ x: 300, y: 50 }, { x: 550, y: 300 }, { x: 300, y: 550 }, { x: 50, y: 300 }])} pathLength="1" style={{ animationDelay: '3s' }} />
			</svg>
		</div>
	)
}

export function PixelBackground() {
	return <div className="bg-pixel" />
}

export function ClayBackground() {
	return <div className="bg-clay" />
}
