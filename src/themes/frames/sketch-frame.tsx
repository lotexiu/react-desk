import { SketchUtils } from '@lotexiu/typescript'
import type { TFrameProps } from '@lotexiu/atlas/themes/types'

const INSET = 6
const DRAWINGS = 3

export function SketchFrame({ width, height, seed }: TFrameProps) {
	const rectangle = { x: INSET, y: INSET, width: Math.max(0, width - INSET * 2), height: Math.max(0, height - INSET * 2) }
	const drawings = SketchUtils.variants(DRAWINGS, { seed }, (options) => JSON.stringify([
		SketchUtils.shape(rectangle, { ...options, jitter: 1.8, segmentLength: 60 }),
		SketchUtils.rectangle(rectangle, { ...options, jitter: 1.7, overshoot: 5 }),
		SketchUtils.rectangle(rectangle, { ...options, jitter: 2.6, overshoot: 3, seed: `${options.seed}:second` }),
		SketchUtils.line({ x: rectangle.x + 6, y: INSET + 38 }, { x: rectangle.x + rectangle.width - 6, y: INSET + 38 }, options),
	]))
	return (
		<div className="window-frame-art boil" aria-hidden>
			{drawings.map((drawing) => {
				const [fill, stroke, shade, divider] = JSON.parse(drawing) as string[]
				return (
					<svg key={drawing} width={width} height={height}>
						<path d={fill} fill="var(--surface)" />
						<g fill="none" stroke="var(--outline)" strokeLinecap="round">
							<path d={stroke} strokeWidth="2.2" />
							<path d={shade} strokeWidth="1" opacity="0.55" />
							<path d={divider} strokeWidth="1.6" />
						</g>
					</svg>
				)
			})}
		</div>
	)
}
