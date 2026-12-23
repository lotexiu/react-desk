import { useEffect, useState } from 'react'

export function useProgressiveCount(total: number, initialCount: number): number {
	const [count, setCount] = useState(initialCount)
	useEffect(() => {
		if (count >= total) return
		const handle = requestAnimationFrame(() => setCount(count + 1))
		return () => cancelAnimationFrame(handle)
	}, [count, total])
	return Math.min(count, total)
}
