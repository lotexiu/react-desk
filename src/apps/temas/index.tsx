import { useMemo } from 'react'
import { Form, Slider, Switch, writable } from '@lotexiu/typescript'
import type { ThemeStyle } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { deskTheme, selectStyle, setMode, styleInfos } from '@lotexiu/atlas/themes/engine'
import { AccentPicker } from './AccentPicker'
import { openApp } from '@lotexiu/atlas/core/desk'
import { APP_BY_ID } from '@lotexiu/atlas/apps/registry'
import { BackdropCard } from '../configuracoes/backdrop-card'
import { EffectPicker } from './EffectPicker'
import { DESK_STYLES } from '@lotexiu/atlas/themes/styles/definitions'
import { SwitchView, FormControlView, SliderView } from '../../ui/controls'
import { StylePreview } from './StylePreview'
import { useProgressiveCount } from '../../ui/use-progressive-count'
import { INITIAL_PREVIEW_COUNT, PREVIEW_HEIGHT } from '@lotexiu/atlas/apps/temas/preview'


function AdjustmentsForm({ style }: { style: ThemeStyle }) {
	const form = useMemo(() => new Form({
		definitions: style.adjustments,
		values: writable(() => deskTheme.activeAdjustments() as never, (next) => deskTheme.setAdjustments(next as never)),
	}), [style])
	const entries = Object.entries(form.controls as Record<string, unknown>)
	return (
		<div className="card">
			<h3>Ajustes do estilo — gerados por um Form</h3>
			{entries.map(([id, control]) => (
				<div key={id} className="row">
					<span className="small" style={{ width: 140 }}>{(style.adjustments as Record<string, { label?: string }>)[id].label ?? id}</span>
					<div className="grow"><FormControlView control={control} label={id} /></div>
				</div>
			))}
		</div>
	)
}

function Themes() {
	const style = useReactive(deskTheme.style)
	const checks = useReactive(deskTheme.checks)
	const darkMode = useMemo(() => new Switch({ value: writable(() => deskTheme.mode() === 'dark', (isDark) => setMode(isDark ? 'dark' : 'light')) }), [])
	const contrast = useMemo(() => new Slider({ min: -1, max: 1, step: 0.25, value: deskTheme.contrast, format: (value) => value.toFixed(2) }), [])
	const failing = checks.filter((check) => !check.passed)
	const mountedPreviews = useProgressiveCount(styleInfos.length, INITIAL_PREVIEW_COUNT)
	return (
		<div className="page">
			<div><h1>Temas</h1><p className="muted">Cada estilo é um <span className="mono">ThemeStyle</span>: paletas, papéis de cor com contraste exigido, ajustes e tokens. A lib gera as variáveis CSS; o resto é CSS comum.</p></div>
			<div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))' }}>
				{styleInfos.map((info, position) => {
					const selected = info.id === style.name
					return (
						<article key={info.id} className="card" style={selected ? { borderColor: 'var(--accent)' } : undefined}>
							{position < mountedPreviews ? <StylePreview style={styleFor(info.id)} /> : <div style={{ height: PREVIEW_HEIGHT }} aria-hidden />}
							<div className="row"><h2 className="grow">{info.label}</h2>{selected && <span className="badge" data-tone="success">em uso</span>}</div>
							<p className="muted small">{info.description}</p>
							<p className="small"><span className="muted">Inspiração:</span> {info.inspiration}</p>
							<button className="btn" data-kind={selected ? undefined : 'primary'} data-size="small" disabled={selected} onClick={() => selectStyle(info.id)}>Usar</button>
						</article>
					)
				})}
			</div>
			<div className="card">
				<h3>Cor e modo</h3>
				<div className="row"><span className="small" style={{ width: 140 }}>Modo escuro</span><SwitchView control={darkMode} label="Modo escuro" /></div>
				<div className="row"><span className="small" style={{ width: 140 }}>Contraste</span><div className="grow"><SliderView control={contrast} label="Contraste" /></div></div>
				<div className="row">
					<span className="small" style={{ width: 140 }}>Cor de destaque</span>
					<AccentPicker />
				</div>
				<div className="row">
					<span className="small" style={{ width: 140 }}>A partir de uma imagem</span>
					<button className="btn" data-size="small" onClick={() => openApp(APP_BY_ID.get('papel-de-parede')!)}>Abrir o papel de parede</button>
				</div>
			</div>
			<BackdropCard />
			<div className="card">
				<h3>Efeito do mouse (física)</h3>
				<EffectPicker />
			</div>
			<AdjustmentsForm style={style} />
			<div className="card">
				<h3>Verificação de contraste (Theme.checks)</h3>
				<div className="row" style={{ gap: 6 }}>{checks.map((check) => <span key={String(check.role)} className="badge" data-tone={check.passed ? 'success' : 'danger'}>{String(check.role)} {check.passed ? '✓' : '✗'}</span>)}</div>
				<p className="small muted">{failing.length === 0 ? 'Todos os pares de cores atingem o contraste pedido pelo estilo.' : `${failing.length} par(es) abaixo do contraste pedido.`}</p>
			</div>
		</div>
	)
}

function styleFor(id: string): ThemeStyle {
	return (DESK_STYLES.find((entry) => entry.style.name === id) ?? DESK_STYLES[0]).style as ThemeStyle
}

export { Themes }
