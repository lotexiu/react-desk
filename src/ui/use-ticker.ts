import { useEffect, useMemo } from 'react'
import type { RefObject } from 'react'
import { ticker } from '@lotexiu/typescript'
import { whileElementVisible } from '@lotexiu/atlas/ui/while-visible'

export function useTicker(intervalMilliseconds: number, running = true) {
	const clock = useMemo(() => ticker(intervalMilliseconds), [intervalMilliseconds])
	useEffect(() => {
		if (!running) return
		clock.start()
		return () => clock.stop()
	}, [clock, running])
	return clock
}

export function useVisibleTicker(intervalMilliseconds: number, elementReference: RefObject<Element | null>) {
	const clock = useMemo(() => ticker(intervalMilliseconds), [intervalMilliseconds])
	useEffect(() => {
		if (elementReference.current === null) return
		return whileElementVisible(elementReference.current, () => {
			clock.start()
			return clock.stop
		})
	}, [clock, elementReference])
	return clock
}
