import { useEffect } from 'react'
import { startMetrics } from '@lotexiu/atlas/core/metrics'
import { followViewport } from '@lotexiu/atlas/core/viewport'
import { Desktop } from './shell/Desktop'

export default function App() {
	useEffect(() => {
		const stops = [startMetrics(), followViewport()]
		return () => stops.forEach((stop) => stop())
	}, [])
	return <Desktop />
}
