import { useEffect, useMemo } from 'react'
import { ticker } from '@lotexiu/typescript'

export function useTicker(intervalMilliseconds: number, running = true) {
	const clock = useMemo(() => ticker(intervalMilliseconds), [intervalMilliseconds])
	useEffect(() => {
		if (!running) return
		clock.start()
		return () => clock.stop()
	}, [clock, running])
	return clock
}
