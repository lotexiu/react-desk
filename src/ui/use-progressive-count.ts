import { useEffect, useMemo } from 'react'
import { createProgressiveCount } from '@lotexiu/atlas/ui/progressive-count'
import { useReactive } from '@lotexiu/react'

export function useProgressiveCount(total: number, initialCount: number): number {
	const progressive = useMemo(() => createProgressiveCount(total, initialCount), [total, initialCount])
	useEffect(() => progressive.start(), [progressive])
	return useReactive(progressive.count)
}
