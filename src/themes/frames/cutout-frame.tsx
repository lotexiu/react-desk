import { SketchUtils } from '@lotexiu/typescript'
import type { TFrameProps } from '@lotexiu/atlas/themes/types'

const INSET = 2
const BORDER = 8
const SHADOW_OFFSET = 8

export function CutoutFrame({ width, height, seed }: TFrameProps) {
	const outer = { x: INSET, y: INSET, width: Math.max(0, width - INSET * 2 - SHADOW_OFFSET), height: Math.max(0, height - INSET * 2 - SHADOW_OFFSET) }
	const inner = { x: outer.x + BORDER, y: outer.y + BORDER, width: Math.max(0, outer.width - BORDER * 2), height: Math.max(0, outer.height - BORDER * 2) }
	const edge = SketchUtils.shape(outer, { seed, jitter: 2.2, segmentLength: 16 })
	const sheet = SketchUtils.shape(inner, { seed: `${seed}:sheet`, jitter: 1, segmentLength: 30 })
	return (
		<svg className="window-frame-art" width={width} height={height} aria-hidden>
			<path d={edge} fill="rgba(20, 10, 40, 0.35)" transform={`translate(${SHADOW_OFFSET} ${SHADOW_OFFSET})`} />
			<path d={edge} fill="#fffdf5" />
			<path d={sheet} fill="var(--surface)" />
		</svg>
	)
}
