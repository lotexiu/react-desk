import { useEffect, useRef, useState } from 'react'

export function useElementSize(fallbackWidth: number, fallbackHeight: number) {
	const reference = useRef<HTMLDivElement>(null)
	const [size, setSize] = useState({ width: fallbackWidth, height: fallbackHeight })
	useEffect(() => {
		const element = reference.current
		if (element === null) return
		const measure = () => {
			const width = Math.max(10, Math.floor(element.clientWidth))
			const height = Math.max(10, Math.floor(element.clientHeight))
			setSize((current) => (current.width === width && current.height === height ? current : { width, height }))
		}
		measure()
		const observer = new ResizeObserver(measure)
		observer.observe(element)
		return () => observer.disconnect()
	}, [])
	return [reference, size] as const
}
