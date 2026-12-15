import { useEffect, useRef, useState } from 'react'

export function useElementWidth(fallback = 400) {
	const reference = useRef<HTMLDivElement>(null)
	const [width, setWidth] = useState(fallback)
	useEffect(() => {
		const element = reference.current
		if (element === null) return
		const measure = () => setWidth(Math.max(10, Math.floor(element.clientWidth)))
		measure()
		const observer = new ResizeObserver(measure)
		observer.observe(element)
		return () => observer.disconnect()
	}, [])
	return [reference, width] as const
}
