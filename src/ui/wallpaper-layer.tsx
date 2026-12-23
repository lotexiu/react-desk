import { useEffect, useRef } from 'react'
import { useReactive } from '@lotexiu/react'
import { deskTheme } from '@lotexiu/atlas/themes/engine'
import { wallpaper, wallpaperBlur, wallpaperDim, wallpaperFit } from '@lotexiu/atlas/core/wallpaper'

export function WallpaperLayer() {
	const current = useReactive(wallpaper)
	const dim = useReactive(wallpaperDim)
	const blur = useReactive(wallpaperBlur)
	const fit = useReactive(wallpaperFit)
	const adjustments = useReactive(deskTheme.activeAdjustments)
	const videoReference = useRef<HTMLVideoElement>(null)
	const animated = adjustments.animated
	useEffect(() => {
		const video = videoReference.current
		if (video === null) return
		if (animated) video.play().catch(() => undefined)
		else video.pause()
	}, [animated, current])
	if (current === undefined) return null
	const mediaStyle = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: fit === 'contain' ? 'contain' : 'cover', filter: blur > 0 ? `blur(${blur}px)` : undefined, transform: blur > 0 ? 'scale(1.06)' : undefined } as const
	return (
		<div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: 'var(--bg)' }}>
			{current.kind === 'video' ? <video ref={videoReference} src={current.url} muted loop playsInline autoPlay style={mediaStyle} /> : <img src={current.url} alt="" style={mediaStyle} />}
			<div style={{ position: 'absolute', inset: 0, background: `rgba(0, 0, 0, ${dim})` }} />
		</div>
	)
}
