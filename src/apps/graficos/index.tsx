import { useMemo, useState } from 'react'
import { RadioGroup, Slider, Switch } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { CHARTS } from '@lotexiu/atlas/apps/graficos/catalog'
import { AppIcon } from '../../ui/app-icon'
import { RadioGroupView, SliderView, SwitchView } from '../../ui/controls'
import { CHART_RENDERERS } from './renderers'

export function ChartGallery() {
	const [chartId, setChartId] = useState(CHARTS[0].id)
	const [running, setRunning] = useState(true)
	const seed = useMemo(() => new Slider({ min: 1, max: 40, step: 1, value: 7 }), [])
	const animated = useMemo(() => new Switch({ value: true }), [])
	const entry = CHARTS.find((chart) => chart.id === chartId) ?? CHARTS[0]
	const variants = useMemo(() => new RadioGroup<string, string>({ items: Object.keys(entry.variants), label: (key) => entry.variants[key], value: Object.keys(entry.variants)[0] }), [entry])
	const seedValue = useReactive(seed.value)
	const animatedValue = useReactive(animated.value)
	const variant = useReactive(variants.value) ?? Object.keys(entry.variants)[0]
	return (
		<div style={{ display: 'grid', gridTemplateColumns: '190px minmax(0, 1fr)', height: '100%' }}>
			<nav className="grid" style={{ alignContent: 'start', padding: 'var(--gap)', gap: 4, borderRight: 'var(--border-width) solid var(--outline)', overflow: 'auto' }} aria-label="Tipos de gráfico">
				{CHARTS.map((chart) => (
					<button key={chart.id} type="button" className="btn" data-kind={chart.id === entry.id ? 'primary' : undefined} style={{ justifyContent: 'flex-start' }} onClick={() => setChartId(chart.id)}>
						<AppIcon name={chart.icon} />
						{chart.title}
					</button>
				))}
			</nav>
			<div className="page" style={{ overflow: 'auto', minWidth: 0 }}>
				<div>
					<h1>{entry.title}</h1>
					<p className="muted small">{entry.summary}</p>
				</div>
				<div className="row">
					{Object.keys(entry.variants).length > 1 && <RadioGroupView control={variants} />}
					<label className="row small"><SwitchView control={animated} label="Animar" /> animar</label>
					{entry.id === 'tempo-real'
						? <button className="btn" data-size="small" onClick={() => setRunning(!running)}>{running ? 'pausar' : 'continuar'}</button>
						: <div className="row" style={{ width: 240, flexWrap: 'nowrap' }}><span className="small muted">dados</span><SliderView control={seed} label="Semente dos dados" /></div>}
				</div>
				<div className="card">{CHART_RENDERERS[entry.id]({ seed: seedValue, animated: animatedValue, variant, running })}</div>
				<div className="row small">{entry.libraries.map((library) => <span key={library} className="badge">{library}</span>)}</div>
				<pre className="code">{entry.code}</pre>
			</div>
		</div>
	)
}
