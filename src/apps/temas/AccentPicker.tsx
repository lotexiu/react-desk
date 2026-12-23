import { ColorUtils } from '@lotexiu/typescript'
import type { TColor } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { chooseAccent, deskTheme } from '@lotexiu/atlas/themes/engine'

const SWATCHES = ['#7c5cff', '#3b82f6', '#1fb5d6', '#27d65a', '#9bbc0f', '#f5b82e', '#ff5a36', '#f06292', '#ff2bd6', '#a1a1aa']

export function AccentPicker() {
	const roles = useReactive(deskTheme.roles) as Record<string, TColor>
	const current = ColorUtils.toHex(roles.accent)
	return (
		<div className="row" style={{ gap: 8 }}>
			{SWATCHES.map((swatch) => (
				<button key={swatch} type="button" aria-label={`Usar ${swatch}`} aria-pressed={swatch.toLowerCase() === current.toLowerCase()} onClick={() => chooseAccent(swatch)} style={{ width: 24, height: 24, borderRadius: '50%', border: swatch.toLowerCase() === current.toLowerCase() ? '3px solid var(--text)' : '2px solid var(--outline)', background: swatch, cursor: 'pointer', padding: 0 }} />
			))}
			<label className="row small" style={{ gap: 6 }}>
				<input type="color" aria-label="Outra cor" value={current} onChange={(event) => chooseAccent(event.target.value)} style={{ width: 32, height: 28, padding: 0, border: 'var(--border-width) solid var(--outline)', background: 'transparent', borderRadius: 'var(--radius)', cursor: 'pointer' }} />
				outra
			</label>
			<span className="badge mono">{current}</span>
			<button className="btn" data-size="small" onClick={() => chooseAccent(undefined)}>Voltar à cor do estilo</button>
		</div>
	)
}
