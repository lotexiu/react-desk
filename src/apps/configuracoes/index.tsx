import { useMemo } from 'react'
import type { ReactNode } from 'react'
import { Bell, Lock } from 'lucide-react'
import { RadioGroup, Slider, Switch } from '@lotexiu/typescript'
import { lockScreen } from '../../core/lock'
import { doNotDisturb, notify } from '../../core/notifications'
import { soundsEnabled } from '../../core/sounds'
import { CURSOR_CHOICES, PANEL_ALIGNMENTS, PANEL_POSITIONS, PANEL_SIZE, cursorChoice, panelAlignment, panelAutoHide, panelFitContent, panelFloating, panelFrameRate, panelLabels, panelPosition, panelSize } from '../../core/panel'
import { restoreDefaultShortcuts } from '../../core/shortcuts'
import { PageHeader } from '../../ui/page-header'
import { RadioGroupView, SliderView, SwitchView } from '../../ui/controls'

const LABELS: Readonly<Record<string, string>> = {
	bottom: 'Embaixo',
	top: 'Em cima',
	left: 'Esquerda',
	right: 'Direita',
	start: 'Início',
	center: 'Centro',
	default: 'Do sistema',
	neon: 'Neon',
	pixel: 'Pixel',
	large: 'Grande',
}

const labelOf = (key: string) => LABELS[key]

function Setting({ label, children }: { label: string; children: ReactNode }) {
	return (
		<div className="row">
			<span className="small" style={{ width: 170 }}>{label}</span>
			<div className="grow">{children}</div>
		</div>
	)
}

export function SettingsLab() {
	const position = useMemo(() => new RadioGroup<string, string>({ items: PANEL_POSITIONS, label: labelOf, value: panelPosition }), [])
	const alignment = useMemo(() => new RadioGroup<string, string>({ items: PANEL_ALIGNMENTS, label: labelOf, value: panelAlignment }), [])
	const cursor = useMemo(() => new RadioGroup<string, string>({ items: CURSOR_CHOICES, label: labelOf, value: cursorChoice }), [])
	const size = useMemo(() => new Slider({ min: PANEL_SIZE.MINIMUM, max: PANEL_SIZE.MAXIMUM, step: 2, value: panelSize, format: (value) => `${value}px` }), [])
	const floating = useMemo(() => new Switch({ value: panelFloating }), [])
	const fitContent = useMemo(() => new Switch({ value: panelFitContent }), [])
	const autoHide = useMemo(() => new Switch({ value: panelAutoHide }), [])
	const labels = useMemo(() => new Switch({ value: panelLabels }), [])
	const frameRate = useMemo(() => new Switch({ value: panelFrameRate }), [])
	const sounds = useMemo(() => new Switch({ value: soundsEnabled }), [])
	const silence = useMemo(() => new Switch({ value: doNotDisturb }), [])
	return (
		<div className="page">
			<PageHeader title="Configurações" summary="Cada opção é um signal guardado no navegador; os controles headless escrevem direto nele e a mesa reage." />
			<div className="card">
				<h3>Painel</h3>
				<Setting label="Posição"><RadioGroupView control={position} /></Setting>
				<Setting label="Alinhamento"><RadioGroupView control={alignment} /></Setting>
				<Setting label="Altura ou largura"><SliderView control={size} label="Altura ou largura do painel" /></Setting>
				<Setting label="Flutuante"><SwitchView control={floating} label="Painel flutuante" /></Setting>
				<Setting label="Largura só do conteúdo"><SwitchView control={fitContent} label="Largura só do conteúdo" /></Setting>
				<Setting label="Ocultar automaticamente"><SwitchView control={autoHide} label="Ocultar automaticamente" /></Setting>
				<Setting label="Nome nas tarefas"><SwitchView control={labels} label="Nome nas tarefas" /></Setting>
				<Setting label="Mostrar fps"><SwitchView control={frameRate} label="Mostrar fps" /></Setting>
			</div>
			<div className="card">
				<h3>Cursor</h3>
				<RadioGroupView control={cursor} />
			</div>
			<div className="card">
				<h3>Sons e notificações</h3>
				<Setting label="Sons do sistema"><SwitchView control={sounds} label="Sons do sistema" /></Setting>
				<Setting label="Não perturbe"><SwitchView control={silence} label="Não perturbe" /></Setting>
				<div className="row">
					<button type="button" className="btn" onClick={() => notify('Teste', 'É assim que uma notificação aparece.')}><Bell size={16} aria-hidden /> Testar notificação</button>
				</div>
			</div>
			<div className="card">
				<h3>Sessão</h3>
				<div className="row">
					<button type="button" className="btn" onClick={lockScreen}><Lock size={16} aria-hidden /> Bloquear tela</button>
					<button type="button" className="btn" onClick={restoreDefaultShortcuts}>Restaurar atalhos padrão</button>
				</div>
			</div>
		</div>
	)
}
