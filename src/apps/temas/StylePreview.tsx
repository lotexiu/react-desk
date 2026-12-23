import { useMemo } from 'react'
import type { CSSProperties } from 'react'
import { Theme } from '@lotexiu/typescript'
import type { ThemeStyle } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { Folder, Sparkles } from 'lucide-react'
import { deskTheme } from '@lotexiu/atlas/themes/engine'
import { PREVIEW_HEIGHT } from '@lotexiu/atlas/apps/temas/preview'

export function StylePreview({ style }: { style: ThemeStyle }) {
	const mode = useReactive(deskTheme.mode)
	const tokens = useMemo(() => new Theme<ThemeStyle>({ style, mode }).tokens() as Record<string, string>, [style, mode])
	const variables = Object.fromEntries(Object.entries(tokens).map(([name, value]) => [`--${name}`, value])) as CSSProperties
	return (
		<div data-style={style.name} data-mode={mode} data-animated="false" style={{ ...variables, position: 'relative', height: PREVIEW_HEIGHT, overflow: 'hidden', background: tokens.bg, borderRadius: 'var(--radius)', fontFamily: tokens.font, pointerEvents: 'none' }}>
			<div className="window" style={{ left: 14, top: 14, right: 14, bottom: 14, animation: 'none', fontFamily: tokens.font }} data-active="">
				<div className="titlebar" style={{ cursor: 'default' }}><span className="window-title"><Folder size={14} aria-hidden /> Janela</span></div>
				<div className="window-body" style={{ padding: 8, display: 'flex', gap: 6, alignItems: 'center' }}>
					<span className="btn" data-kind="primary" data-size="small"><Sparkles size={12} aria-hidden /> Ação</span>
					<span className="btn" data-size="small">Outra</span>
					<span className="badge">badge</span>
				</div>
			</div>
		</div>
	)
}
