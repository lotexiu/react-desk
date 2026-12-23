import { useMemo } from 'react'
import { ExternalLink } from 'lucide-react'
import { Select, signal, Switch, TextField } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { deskTheme } from '@lotexiu/atlas/themes/engine'
import { SelectView } from '../../ui/choice-controls'
import { SwitchView } from '../../ui/controls'
import { PageHeader } from '../../ui/page-header'
import { TextFieldView } from '../../ui/text-controls'
import { FEEDBACK_KINDS, issueAddress } from '@lotexiu/atlas/apps/feedback/issue'
import { FEEDBACK_TARGETS } from '../../framework'

export function FeedbackLab() {
	const kindValue = useMemo(() => signal<string | undefined>('bug'), [])
	const targetValue = useMemo(() => signal<string | undefined>('react-desk'), [])
	const kind = useMemo(() => new Select<unknown, string>({ items: FEEDBACK_KINDS.map(({ value, label }) => ({ value, label })), value: kindValue }), [kindValue])
	const target = useMemo(() => new Select<unknown, string>({ items: FEEDBACK_TARGETS.map((entry) => ({ ...entry })), value: targetValue }), [targetValue])
	const title = useMemo(() => new TextField<unknown>({ maxLength: 120 }), [])
	const description = useMemo(() => signal(''), [])
	const environment = useMemo(() => new Switch({ value: true }), [])
	const chosenKind = useReactive(kindValue)
	const chosenTarget = useReactive(targetValue)
	const titleText = useReactive(title.value)
	const descriptionText = useReactive(description)
	const includeEnvironment = useReactive(environment.value)
	const style = useReactive(deskTheme.style).name
	const mode = useReactive(deskTheme.mode)
	const kindEntry = FEEDBACK_KINDS.find((entry) => entry.value === chosenKind) ?? FEEDBACK_KINDS[0]
	const details = `estilo ${style} (${mode}), tela ${window.innerWidth}×${window.innerHeight}, navegador ${navigator.userAgent}`
	const body = [descriptionText.trim() || kindEntry.template, includeEnvironment ? `\n---\nAmbiente: ${details}` : ''].join('\n')
	const ready = titleText.trim().length > 0
	return (
		<div className="page">
			<PageHeader title="Enviar feedback" summary="Nada é enviado daqui: o botão abre o GitHub com a issue preenchida, e você revisa antes de publicar (precisa de uma conta no GitHub)." />
			<div className="card">
				<div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
					<div className="grid" style={{ gap: 4 }}><span className="small muted">Tipo</span><SelectView control={kind} label="Tipo de feedback" /></div>
					<div className="grid" style={{ gap: 4 }}><span className="small muted">Sobre</span><SelectView control={target} label="Sobre o que é" /></div>
				</div>
				<div className="grid" style={{ gap: 4 }}><span className="small muted">Título</span><TextFieldView control={title} label="Título" placeholder="Resumo em uma linha" /></div>
				<label className="grid" style={{ gap: 4 }}>
					<span className="small muted">Descrição</span>
					<textarea className="field" rows={6} style={{ resize: 'vertical', padding: 10 }} value={descriptionText} placeholder={kindEntry.template.replaceAll('*', '')} onChange={(event) => description.set(event.target.value)} />
				</label>
				<div className="row"><SwitchView control={environment} label="Incluir dados do ambiente" /><span className="small">Incluir estilo, tamanho da tela e navegador</span></div>
				{includeEnvironment && <p className="small muted mono" style={{ overflowWrap: 'anywhere' }}>{details}</p>}
				<div className="row">
					<button type="button" className="btn" data-kind="primary" disabled={!ready} onClick={() => window.open(issueAddress(chosenTarget ?? 'react-desk', `${kindEntry.prefix}: ${titleText.trim()}`, body), '_blank', 'noopener,noreferrer')}>
						<ExternalLink size={16} aria-hidden /> Abrir issue no GitHub
					</button>
					{!ready && <span className="small muted">Escreva um título para continuar.</span>}
				</div>
			</div>
		</div>
	)
}
