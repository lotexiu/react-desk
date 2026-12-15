import { signal } from '@lotexiu/typescript'
import type { TRect } from '@lotexiu/typescript'
import { TASKBAR_HEIGHT } from './declarations'

function measureDeskArea(): TRect {
	return { x: 0, y: 0, width: window.innerWidth, height: Math.max(0, window.innerHeight - TASKBAR_HEIGHT) }
}

export const deskArea = signal<TRect>(measureDeskArea())

export function followViewport(): () => void {
	const update = () => deskArea.set(measureDeskArea())
	window.addEventListener('resize', update)
	return () => window.removeEventListener('resize', update)
}
