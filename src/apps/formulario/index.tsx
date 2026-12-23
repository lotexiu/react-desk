import { useMemo, useState } from 'react'
import { Form } from '@lotexiu/typescript'
import type { TControlDefinitions } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { notify } from '@lotexiu/atlas/core/notifications'
import { FormControlView } from '../../ui/controls'

const REGISTRATION_DEFINITIONS = {
	name: { kind: 'text', label: 'Nome completo', default: '', required: true, maxLength: 60 },
	phone: { kind: 'text', label: 'Telefone', default: '', mask: '(00) 00000-0000' },
	postalCode: { kind: 'text', label: 'CEP', default: '', mask: '00000-000' },
	age: { kind: 'range', label: 'Idade', default: 30, min: 18, max: 90, step: 1 },
	plan: { kind: 'choice', label: 'Plano', default: 'basic', options: ['basic', 'plus', 'pro'], optionLabels: { basic: 'Básico', plus: 'Plus', pro: 'Pro' }, control: 'radio' },
	contact: { kind: 'choice', label: 'Contato preferido', default: 'email', options: ['email', 'phone', 'message'], optionLabels: { email: 'E-mail', phone: 'Ligação', message: 'Mensagem' } },
	newsletter: { kind: 'toggle', label: 'Receber novidades', default: false, control: 'checkbox' },
	notifications: { kind: 'toggle', label: 'Notificações', default: true },
} as const satisfies TControlDefinitions

const EXAMPLE_VALUES = { name: 'Maria Souza', phone: '11987654321', postalCode: '01310100', age: 41, plan: 'pro', contact: 'phone', newsletter: true, notifications: false } as const

export function RegistrationForm() {
	const form = useMemo(() => new Form({ id: 'registration', definitions: REGISTRATION_DEFINITIONS }), [])
	const values = useReactive(form.values)
	const invalid = useReactive(form.invalid)
	const dirty = useReactive(form.dirty)
	const [saved, setSaved] = useState<string | null>(null)
	const save = () => {
		setSaved(JSON.stringify(values, null, 1))
		notify('Formulário salvo', 'Nada é enviado: os dados aparecem só nesta janela.')
	}
	return (
		<div className="page">
			<div>
				<h1>Formulário gerado</h1>
				<p className="muted small">Só a lista de definições existe aqui: o Form cria os controles certos (campo com máscara, slider, rádio, seleção, caixa e chave), valida e acompanha o que mudou.</p>
			</div>
			<div className="row small">
				<span className="badge" data-tone={invalid ? 'danger' : 'success'}>{invalid ? 'campos pendentes' : 'tudo certo'}</span>
				<span className="badge" data-tone={dirty ? 'warning' : undefined}>{dirty ? 'alterado' : 'sem alterações'}</span>
			</div>
			<div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr)', alignItems: 'start' }}>
				<div className="card">
					{form.fields.map((field) => (
						<div key={field.id} className="grid" style={{ gap: 4 }}>
							<span className="small muted">{field.definition.label}</span>
							<FormControlView control={field.control} label={field.definition.label} />
						</div>
					))}
					<div className="row">
						<button className="btn" data-kind="primary" disabled={invalid} onClick={save}>Salvar</button>
						<button className="btn" onClick={() => form.assign(EXAMPLE_VALUES)}>Preencher exemplo</button>
						<button className="btn" disabled={!dirty} onClick={() => form.reset()}>Restaurar padrões</button>
					</div>
				</div>
				<div className="grid" style={{ gap: 4 }}>
					<h3>valores</h3>
					<pre className="code">{JSON.stringify(values, null, 1)}</pre>
					{saved !== null && (
						<>
							<h3>último salvo</h3>
							<pre className="code">{saved}</pre>
						</>
					)}
				</div>
			</div>
		</div>
	)
}
