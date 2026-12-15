import { useMemo, useRef, useState } from 'react'
import { Random, Slider, Switch, Virtualizer, writable } from '@lotexiu/typescript'
import { useReactive, useVirtualizer } from '@lotexiu/react'
import { SliderView, SwitchView } from '../../ui/controls'

const FIRST_NAMES = ['Ana', 'Bruno', 'Carla', 'Diego', 'Eva', 'Felipe', 'Gabi', 'Hugo', 'Iara', 'João', 'Késia', 'Luan']
const LAST_NAMES = ['Silva', 'Souza', 'Costa', 'Lima', 'Pereira', 'Rocha', 'Alves', 'Melo', 'Dias', 'Nunes']
const FIXED_HEIGHT = 32
const COUNT_STEPS = [1_000, 10_000, 100_000, 1_000_000]

function rowFor(index: number) {
	const random = new Random(index + 1)
	return { name: `${FIRST_NAMES[random.int(0, FIRST_NAMES.length - 1)]} ${LAST_NAMES[random.int(0, LAST_NAMES.length - 1)]}`, score: random.int(0, 1000), height: 28 + random.int(0, 3) * 12 }
}

function VirtualList() {
	const countStep = useMemo(() => new Slider({ min: 0, max: COUNT_STEPS.length - 1, step: 1, value: 2, format: (value) => COUNT_STEPS[value].toLocaleString('pt-BR') }), [])
	const heightSwitch = useMemo(() => new Switch({ value: false }), [])
	const variable = useReactive(heightSwitch.value)
	const step = useReactive(countStep.value)
	const count = COUNT_STEPS[step]
	const rows = useMemo(() => new Virtualizer({ count: writable(() => COUNT_STEPS[countStep.value()], () => {}), itemSize: variable ? (index) => rowFor(index).height : FIXED_HEIGHT, overscan: 4 }), [countStep, variable])
	const containerReference = useRef<HTMLDivElement>(null)
	const { items, totalSize } = useVirtualizer(rows, containerReference)
	const scrollOffset = useReactive(rows.scrollOffset)
	const [target, setTarget] = useState('5000')

	return (
		<div style={{ display: 'grid', gridTemplateRows: 'auto 1fr', height: '100%' }}>
			<div className="page" style={{ paddingBottom: 0 }}>
				<div className="row">
					<div className="grow"><h1>Lista virtual</h1><p className="muted small">Só as linhas visíveis existem no DOM. A conta é do <span className="mono">Virtualizer</span>.</p></div>
					<div className="row small"><SwitchView control={heightSwitch} label="Alturas variáveis" /> alturas variáveis</div>
				</div>
				<div className="row">
					<span className="small muted">Linhas</span>
					<div style={{ width: 240 }}><SliderView control={countStep} label="Quantidade de linhas" /></div>
				</div>
				<div className="row small">
					<span className="badge">{count.toLocaleString('pt-BR')} linhas</span>
					<span className="badge" data-tone="success">{items.length} no DOM</span>
					<span className="badge">altura total {Math.round(totalSize).toLocaleString('pt-BR')}px</span>
					<span className="badge">rolagem {Math.round(scrollOffset).toLocaleString('pt-BR')}px</span>
				</div>
				<div className="row">
					<input className="field" style={{ width: 120 }} inputMode="numeric" value={target} onChange={(event) => setTarget(event.target.value)} aria-label="Índice" />
					{(['start', 'center', 'end'] as const).map((alignment) => (
						<button key={alignment} className="btn" data-size="small" onClick={() => {
							const offset = rows.scrollToIndex(Number(target) || 0, alignment)
							containerReference.current?.scrollTo({ top: offset })
						}}>ir ({alignment})</button>
					))}
				</div>
			</div>
			<div ref={containerReference} style={{ overflow: 'auto', margin: 'var(--gap)', border: 'var(--border-width) solid var(--outline)', borderRadius: 'var(--radius)' }}>
				<div style={{ height: totalSize, position: 'relative' }}>
					{items.map((item) => {
						const row = rowFor(item.index)
						return (
							<div key={item.index} style={{ position: 'absolute', top: item.start, left: 0, right: 0, height: item.size, display: 'flex', alignItems: 'center', gap: 12, padding: '0 12px', borderBottom: '1px solid var(--outline)', background: item.index % 2 ? 'transparent' : 'var(--accent-soft)' }}>
								<span className="mono muted small" style={{ width: 80 }}>#{item.index.toLocaleString('pt-BR')}</span>
								<span className="grow">{row.name}</span>
								<span className="mono small">{row.score}</span>
							</div>
						)
					})}
				</div>
			</div>
		</div>
	)
}

export { VirtualList }
