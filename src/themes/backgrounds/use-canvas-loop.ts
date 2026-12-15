import { useEffect, useRef } from 'react'
import { FrameUtils } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { backgroundCost } from '../../core/metrics'
import { deskTheme } from '../engine'

const GESTURE_SELECTOR = '.window[data-gesture]'

export function useCanvasLoop(draw: (context: CanvasRenderingContext2D, width: number, height: number, seconds: number) => void, scale = 1) {
	const reference = useRef<HTMLCanvasElement>(null)
	const { animated } = useReactive(deskTheme.activeAdjustments)
	useEffect(() => {
		const canvas = reference.current
		const context = canvas?.getContext('2d')
		if (canvas === null || context === null || context === undefined) return
		const resize = () => {
			canvas.width = Math.max(1, Math.floor(canvas.clientWidth * scale))
			canvas.height = Math.max(1, Math.floor(canvas.clientHeight * scale))
		}
		resize()
		window.addEventListener('resize', resize)
		const started = FrameUtils.now()
		let cancel = () => {}
		const frame = () => {
			if (document.querySelector(GESTURE_SELECTOR) === null) {
				const drawStart = performance.now()
				draw(context, canvas.width, canvas.height, (FrameUtils.now() - started) / 1000)
				backgroundCost.push(performance.now() - drawStart)
			}
			if (animated) cancel = FrameUtils.schedule(frame)
		}
		frame()
		return () => {
			cancel()
			window.removeEventListener('resize', resize)
		}
	}, [draw, scale, animated])
	return reference
}
