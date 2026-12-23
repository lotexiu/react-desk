import { useMemo, useState } from 'react'
import { TextField } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { PageHeader } from '../../ui/page-header'
import { TextFieldView } from '../../ui/text-controls'
import { MASK_SPECS } from '@lotexiu/atlas/apps/mascaras/specs'
import type { TMaskSpec } from '@lotexiu/atlas/apps/mascaras/specs'

function Playground({ spec }: { spec: TMaskSpec }) {
	const field = useMemo(() => new TextField<unknown>({ mask: spec.mask, validators: spec.validators }), [spec])
	const text = useReactive(field.value)
	const unmasked = useReactive(field.unmasked)
	const typed = useReactive(field.typed)
	const error = useReactive(field.error)
	return (
		<div className="grid">
			<div className="card">
				<TextFieldView control={field} label={spec.label} placeholder="Digite aqui" />
				<div className="row">
					<button className="btn" data-size="small" onClick={() => field.input(spec.example)}>Preencher exemplo</button>
					<button className="btn" data-size="small" onClick={() => field.reset()}>Limpar</button>
				</div>
				<p className="small muted">{spec.hint}</p>
			</div>
			<div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
				<div className="card stat"><span className="muted small">Texto</span><strong className="mono" style={{ fontSize: 14 }}>{text === '' ? '—' : text}</strong></div>
				<div className="card stat"><span className="muted small">Sem a máscara</span><strong className="mono" style={{ fontSize: 14 }}>{unmasked === '' ? '—' : unmasked}</strong></div>
				<div className="card stat"><span className="muted small">Valor tipado</span><strong className="mono" style={{ fontSize: 14 }}>{typed === undefined || typed === '' ? '—' : String(typed)}</strong></div>
				<div className="card stat"><span className="muted small">Erro</span><strong className="mono" style={{ fontSize: 14 }}>{error ?? 'nenhum'}</strong></div>
			</div>
			<pre className="code">{spec.code}</pre>
		</div>
	)
}

export function MaskLab() {
	const [specId, setSpecId] = useState(MASK_SPECS[0].id)
	const spec = MASK_SPECS.find((candidate) => candidate.id === specId) ?? MASK_SPECS[0]
	return (
		<div className="page">
			<PageHeader title="Máscaras" summary="Escolha uma máscara e digite: o texto é formatado a cada tecla, o cursor não pula, e a lib devolve o texto, os dígitos puros e o valor tipado." />
			<div className="row" style={{ gap: 4 }}>
				{MASK_SPECS.map((candidate) => (
					<button key={candidate.id} className="btn" data-size="small" data-kind={candidate.id === spec.id ? 'primary' : undefined} onClick={() => setSpecId(candidate.id)}>{candidate.label}</button>
				))}
			</div>
			<Playground key={spec.id} spec={spec} />
		</div>
	)
}
