import { useEffect, useRef } from 'react'
import { mountThumbnail } from '@lotexiu/atlas/system/files/thumbnails'
import type { TEntry } from '@lotexiu/atlas/system/files/types'

const ICON_SIZE = 46

export function FileThumb({ entry, iconSize = ICON_SIZE }: { entry: TEntry; iconSize?: number }) {
	const hostReference = useRef<HTMLSpanElement>(null)
	useEffect(() => {
		if (hostReference.current !== null) return mountThumbnail(hostReference.current, entry, iconSize)
	}, [entry, iconSize])
	return <span ref={hostReference} className="files-thumb" />
}
