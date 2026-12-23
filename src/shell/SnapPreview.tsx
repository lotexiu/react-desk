import { useReactive } from '@lotexiu/react'
import { desk, windowDesk } from '@lotexiu/atlas/core/desk'

export function SnapPreview() {
	const rectangle = useReactive(windowDesk.previewRect)
	const windowCount = useReactive(desk.windows).length
	if (rectangle === undefined) return null
	return <div className="snap-preview" style={{ translate: `${rectangle.x}px ${rectangle.y}px`, width: rectangle.width, height: rectangle.height, zIndex: windowCount - 1 }} />
}
