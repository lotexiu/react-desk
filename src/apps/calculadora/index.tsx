import { useReactive } from '@lotexiu/react'
import { calculation, calculationPreview, calculationProblem, calculations, CALCULATOR_KEYS, handleCalculatorKey, pressCalculatorKey, typeCalculation } from '@lotexiu/atlas/apps/calculadora/state'

export function Calculator() {
	const text = useReactive(calculation)
	const preview = useReactive(calculationPreview)
	const problem = useReactive(calculationProblem)
	const history = useReactive(calculations)
	return (
		<div className="calculator">
			<div className="calculator-history">
				{history.length === 0 && <p className="muted small">Digite ou use os botões. O resultado é exato, sem o erro do ponto flutuante.</p>}
				{history.map((entry) => <button key={entry.id} type="button" title="Usar este resultado" onClick={() => typeCalculation(entry.plain)}><span className="muted small">{entry.expression}</span><strong>{entry.result}</strong></button>)}
			</div>
			<div className="calculator-screen">
				<input data-window-keys className="field" autoFocus aria-label="Conta" autoComplete="off" value={text} onChange={(event) => typeCalculation(event.target.value)} onKeyDown={(event) => handleCalculatorKey(event.nativeEvent)} />
				<span className="small" role="status" style={problem === undefined ? undefined : { color: 'var(--danger)' }}>{problem ?? preview}</span>
			</div>
			<div className="calculator-keys">
				{CALCULATOR_KEYS.map(([label, tone, name]) => <button key={label} type="button" className="btn" data-tone={tone} data-kind={label === '=' ? 'primary' : undefined} aria-label={name} onClick={() => pressCalculatorKey(label)}>{label}</button>)}
			</div>
		</div>
	)
}
