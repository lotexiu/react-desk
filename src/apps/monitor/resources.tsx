import { useReactive } from '@lotexiu/react'
import { backgroundCost, domNodes, effectCost, longTaskMilliseconds, longTasks } from '@lotexiu/atlas/core/metrics'
import { threads } from '@lotexiu/atlas/core/threads'
import { liveBlurLimit } from '@lotexiu/atlas/core/quality'
import { EFFECT_CHOICE_BY_ID, mouseEffect } from '@lotexiu/atlas/effects/registry'
import { deskTheme, styleInfos } from '@lotexiu/atlas/themes/engine'
import { LineChart } from '../../ui/line-chart'

const BACKGROUND_BUDGET = 4

export function Resources() {
	const style = useReactive(deskTheme.style)
	const mode = useReactive(deskTheme.mode)
	const tokens = useReactive(deskTheme.tokens)
	const adjustments = useReactive(deskTheme.activeAdjustments)
	const effectId = useReactive(mouseEffect)
	const backgroundValues = useReactive(backgroundCost.values)
	const backgroundSummary = useReactive(backgroundCost.summary)
	const effectValues = useReactive(effectCost.values)
	const effectSummary = useReactive(effectCost.summary)
	const running = useReactive(threads)
	const liveLimit = useReactive(liveBlurLimit)
	const nodes = useReactive(domNodes.values)
	const longCount = useReactive(longTasks)
	const longSummary = useReactive(longTaskMilliseconds.summary)
	const info = styleInfos.find((entry) => entry.id === style.name)
	const threadLabel = (layer: string) => (running[layer]?.kind === 'worker' ? 'thread separada (Worker)' : running[layer]?.kind === 'main' ? 'thread principal' : 'desligado')
	const format = (value: number) => (Number.isNaN(value) ? '—' : `${value.toFixed(2)} ms`)
	return (
		<div className="page">
			<div className="card">
				<h3>Em uso agora</h3>
				<div className="row small">
					<span className="badge">estilo: {info?.label ?? style.name}</span>
					<span className="badge">modo: {mode}</span>
					<span className="badge">efeito: {EFFECT_CHOICE_BY_ID.get(effectId)?.label ?? 'nenhum'}</span>
					<span className="badge">{Object.keys(tokens).length} variáveis CSS</span>
					<span className="badge">fundo desenhado em: {threadLabel('background')}</span>
					<span className="badge">efeito desenhado em: {threadLabel('effect')}</span>
					<span className="badge">janelas com desfoque ao vivo: {liveLimit} (ajusta sozinho conforme o fps)</span>
					<span className="badge">animações: {adjustments.animated ? 'ligadas' : 'desligadas'}</span>
				</div>
			</div>
			<div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))' }}>
				<div className="card stat"><span className="muted small">Fundo (p95)</span><strong>{format(backgroundSummary.p95)}</strong></div>
				<div className="card stat"><span className="muted small">Efeito do mouse (p95)</span><strong>{format(effectSummary.p95)}</strong></div>
				<div className="card stat"><span className="muted small">Elementos no DOM</span><strong>{nodes.at(-1) ?? '—'}</strong></div>
				<div className="card stat"><span className="muted small">Tarefas longas</span><strong>{longCount}</strong><span className="muted small">pior {format(longSummary.maximum)}</span></div>
			</div>
			<div className="card"><h3>Custo de desenhar o fundo animado (ms por quadro, medido onde ele roda)</h3><LineChart values={backgroundValues} minimum={0} maximum={Math.max(BACKGROUND_BUDGET, backgroundSummary.maximum || 0)} unit=" ms" threshold={BACKGROUND_BUDGET} smooth={false} /></div>
			<div className="card"><h3>Custo do efeito do mouse (ms por quadro, medido onde ele roda)</h3>{effectValues.length === 0 ? <p className="muted small">Nenhum efeito ligado. Ative um no botão de brilhos da barra de tarefas.</p> : <LineChart values={effectValues} minimum={0} maximum={Math.max(BACKGROUND_BUDGET, effectSummary.maximum || 0)} unit=" ms" threshold={BACKGROUND_BUDGET} smooth={false} color="var(--success)" />}</div>
			<div className="card"><h3>Elementos no DOM</h3><LineChart values={nodes} formatValue={(value) => String(Math.round(value))} color="var(--warning)" /></div>
			<p className="small muted">Fundo e efeito são desenhados num Worker, com OffscreenCanvas: o custo mostrado acontece em outra thread e não trava a interface. Sem suporte do navegador, o desenho volta para a thread principal e o selo acima avisa.</p>
		</div>
	)
}
