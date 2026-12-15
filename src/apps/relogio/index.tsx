import { PageHeader } from '../../ui/page-header'
import { AnalogClock } from './analog-clock'
import { StopwatchPanel } from './stopwatch-panel'

export function ClockLab() {
	return (
		<div className="page">
			<PageHeader title="Relógio e cronômetro" summary="Os ponteiros usam PathBuilder.polar e o quadro de animação da lib; o cronômetro é o StopWatch, com pausa, voltas, média e melhor volta." />
			<div className="grid" style={{ gridTemplateColumns: 'auto minmax(0, 1fr)', alignItems: 'start' }}>
				<div className="card" style={{ justifyItems: 'center' }}><AnalogClock /></div>
				<StopwatchPanel />
			</div>
			<pre className="code">{`const cronometro = new StopWatch()\ncronometro.start()\ncronometro.lap()\ncronometro.pause()\ncronometro.average()`}</pre>
		</div>
	)
}
