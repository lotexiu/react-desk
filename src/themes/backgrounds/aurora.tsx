import { useMemo } from 'react'
import { ValueNoise } from '@lotexiu/typescript'
import { useCanvasLoop } from './use-canvas-loop'

const BLOB_COLORS = ['124, 92, 255', '0, 198, 255', '255, 92, 168', '64, 255, 180']
const BLOB_SPEED = 0.05

export function AuroraBackground() {
	const noise = useMemo(() => new ValueNoise(7), [])
	const reference = useCanvasLoop((context, width, height, seconds) => {
		context.fillStyle = 'rgb(8, 10, 24)'
		context.fillRect(0, 0, width, height)
		context.globalCompositeOperation = 'screen'
		BLOB_COLORS.forEach((color, index) => {
			const x = noise.at(index * 10 + seconds * BLOB_SPEED, 0.5) * width
			const y = noise.at(0.5, index * 10 + seconds * BLOB_SPEED + 100) * height
			const radius = Math.max(width, height) * (0.32 + noise.at(index, seconds * 0.03) * 0.2)
			const gradient = context.createRadialGradient(x, y, 0, x, y, radius)
			gradient.addColorStop(0, `rgba(${color}, 0.5)`)
			gradient.addColorStop(1, `rgba(${color}, 0)`)
			context.fillStyle = gradient
			context.fillRect(0, 0, width, height)
		})
		context.globalCompositeOperation = 'source-over'
	}, 0.25)
	return <canvas ref={reference} className="bg-canvas" style={{ filter: 'blur(30px) saturate(1.3)' }} />
}
