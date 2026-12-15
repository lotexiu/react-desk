import { useEffect } from 'react'
import { openApp } from './core/desk'
import { startMetrics } from './core/metrics'
import { followViewport } from './core/viewport'
import { APP_BY_ID } from './apps/registry'
import { Desktop } from './shell/Desktop'

export default function App() {
	useEffect(() => {
		const stops = [startMetrics(), followViewport()]
		const vitrine = APP_BY_ID.get('vitrine')
		if (vitrine !== undefined) openApp(vitrine)
		return () => stops.forEach((stop) => stop())
	}, [])
	return <Desktop />
}
