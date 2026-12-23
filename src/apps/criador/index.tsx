import { useCallback, useMemo, useState } from 'react'
import { AppWindow, Pencil, Pin, Play, Save, Trash2 } from 'lucide-react'
import { IdUtils, Select, Tabs, TextField, writable } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { openApp } from '@lotexiu/atlas/core/desk'
import { addShortcut } from '@lotexiu/atlas/core/shortcuts'
import { deskArea } from '@lotexiu/atlas/core/viewport'
import { SelectView } from '../../ui/choice-controls'
import { TabsView } from '../../ui/navigation-controls'
import { TextFieldView } from '../../ui/text-controls'
import { APP_BY_ID } from '@lotexiu/atlas/apps/registry'
import { CodeEditor } from './code-editor'
import { highlight } from '@lotexiu/atlas/apps/criador/highlight'
import { AppSandbox } from './sandbox'
import type { TAppMessage } from './sandbox'
import { draft, userApps } from '@lotexiu/atlas/apps/criador/store'
import { TEMPLATES } from '@lotexiu/atlas/apps/criador/templates'
import type { TAppSource } from '@lotexiu/atlas/apps/criador/templates'
import { removeUserApp, saveUserApp } from '@lotexiu/atlas/apps/criador/user-apps'

const LANGUAGES: readonly { readonly value: keyof TAppSource; readonly label: string }[] = [
	{ value: 'script', label: 'JavaScript' },
	{ value: 'html', label: 'HTML' },
	{ value: 'style', label: 'CSS' },
]

const KEPT_MESSAGES = 50

const changeDraft = (field: keyof TAppSource | 'name', value: string) => draft.set({ ...draft(), [field]: value })

export function AppCreator() {
	const current = useReactive(draft)
	const saved = useReactive(userApps)
	const [running, setRunning] = useState<{ readonly run: number; readonly source: TAppSource | null }>({ run: 0, source: null })
	const [messages, setMessages] = useState<readonly TAppMessage[]>([])
	const name = useMemo(() => new TextField<unknown>({ maxLength: 28, value: writable(() => draft().name, (value) => changeDraft('name', value)) }), [])
	const tabs = useMemo(() => new Tabs<{ value: string; label: string }, string>({ items: LANGUAGES }), [])
	const template = useMemo(
		() =>
			new Select<unknown, string>({
				items: Object.entries(TEMPLATES).map(([value, entry]) => ({ value, label: entry.label })),
				value: writable<string | undefined>(
					() => undefined,
					(chosen) => {
						if (chosen === undefined) return
						draft.set({ id: null, name: TEMPLATES[chosen].label, ...TEMPLATES[chosen].source })
						run(TEMPLATES[chosen].source)
					},
				),
			}),
		[],
	)
	const script = useMemo(() => highlight(current.script), [current.script])

	const collect = useCallback((message: TAppMessage) => setMessages((previous) => [...previous.slice(1 - KEPT_MESSAGES), message]), [])

	function run(source: TAppSource) {
		setMessages([])
		setRunning((previous) => ({ run: previous.run + 1, source }))
	}

	function stop() {
		setMessages([])
		setRunning((previous) => ({ run: previous.run + 1, source: null }))
	}

	const save = () => {
		const id = current.id ?? `meu-${IdUtils.short({ size: 6 })}`
		const app = { id, name: current.name.trim() || 'Meu app', html: current.html, style: current.style, script: current.script }
		saveUserApp(app)
		draft.set(app)
		return id
	}

	const pin = () => {
		const id = save()
		addShortcut({ appId: id, label: APP_BY_ID.get(id)!.title }, deskArea())
	}

	return (
		<div className="creator">
			<div className="creator-layout">
			<div className="row">
				<div style={{ width: 220 }}><TextFieldView control={name} label="Nome do app" placeholder="Nome do app" /></div>
				<div style={{ width: 210 }}><SelectView control={template} label="Modelo" placeholder="Usar um modelo…" /></div>
				<button type="button" className="btn" data-kind="primary" onClick={() => run(current)}><Play size={16} aria-hidden /> Executar</button>
				<button type="button" className="btn" onClick={save}><Save size={16} aria-hidden /> Salvar</button>
				<button type="button" className="btn" onClick={pin}><Pin size={16} aria-hidden /> Criar atalho</button>
			</div>
			<div className="creator-workspace">
				<div className="card creator-editor">
					<TabsView control={tabs} label="Arquivos do app">
						{(selected) => {
							const field = selected as keyof TAppSource
							return <CodeEditor label={`Código ${selected}`} value={current[field]} segments={field === 'script' ? script.segments : undefined} onChange={(value) => changeDraft(field, value)} />
						}}
					</TabsView>
					<p className="small muted" role="status">{script.openLine === null ? 'Sem blocos abertos no JavaScript.' : `JavaScript: há um bloco aberto e não fechado (linha ${script.openLine}).`}</p>
				</div>
				<div className="card creator-run">
					<div className="creator-preview">
						{running.source === null ? <p className="muted small">O código não roda sozinho. Clique em Executar para ver o app.</p> : <AppSandbox key={running.run} source={running.source} title="Pré-visualização" onMessage={collect} />}
					</div>
					<span className="small muted">Console</span>
					<div className="code creator-console">
						{messages.length === 0 ? <span className="muted">console.log aparece aqui</span> : messages.map((message, index) => <div key={index} style={{ color: message.level === 'error' ? 'var(--danger)' : message.level === 'warn' ? 'var(--warning)' : undefined }}>{message.text}</div>)}
					</div>
				</div>
			</div>
			{saved.length > 0 && (
				<div className="card creator-saved">
					<h3>Meus apps</h3>
					{saved.map((app) => (
						<div key={app.id} className="row">
							<AppWindow size={16} aria-hidden />
							<span className="grow">{app.name}</span>
							<button type="button" className="btn" data-size="small" onClick={() => openApp(APP_BY_ID.get(app.id)!)}><Play size={14} aria-hidden /> Abrir</button>
							<button
								type="button"
								className="btn"
								data-size="small"
								onClick={() => {
									draft.set(app)
									stop()
								}}
							>
								<Pencil size={14} aria-hidden /> Editar
							</button>
							<button
								type="button"
								className="btn"
								data-size="small"
								aria-label={`Excluir ${app.name}`}
								onClick={() => {
									removeUserApp(app.id)
									if (current.id === app.id) draft.set({ ...current, id: null })
								}}
							>
								<Trash2 size={14} aria-hidden />
							</button>
						</div>
					))}
				</div>
			)}
			</div>
		</div>
	)
}
