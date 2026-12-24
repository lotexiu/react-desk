import { useEffect, useMemo, useRef } from 'react'
import { Bell } from 'lucide-react'
import { RadioGroup, Slider, Switch, writable } from '@lotexiu/typescript'
import { doNotDisturb, notify } from '@lotexiu/atlas/core/notifications'
import { soundsEnabled } from '@lotexiu/atlas/core/sounds'
import { CURSOR_CHOICES, PANEL_ALIGNMENTS, PANEL_POSITIONS, PANEL_SIZE, cursorChoice, panelAlignment, panelAutoHide, panelFitContent, panelFloating, panelFrameRate, panelLabels, panelPosition, panelSize } from '@lotexiu/atlas/core/panel'
import { ICON_FLOWS, ICON_SIZE_KEYS, alignShortcuts, restoreDefaultShortcuts, shortcutFlow, shortcutIconSize, shortcutSnap } from '@lotexiu/atlas/core/shortcuts'
import type { TIconFlow, TIconSize } from '@lotexiu/atlas/core/shortcuts'
import { deskArea } from '@lotexiu/atlas/core/viewport'
import { revealSettingsTarget } from '@lotexiu/atlas/shell/actions'
import { reopenWindows } from '@lotexiu/atlas/shell/session'
import { PageHeader } from '../../ui/page-header'
import { RadioGroupView, SliderView, SwitchView } from '../../ui/controls'
import { AccountCard } from './account-card'
import { BackdropCard } from './backdrop-card'
import { EnergyCard } from './energy-card'
import { ResetCard } from './reset-card'
import { Setting } from './setting'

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
	small: 'Pequeno',
	medium: 'Médio',
	columns: 'Em colunas',
	rows: 'Em linhas',
}

const labelOf = (key: string) => LABELS[key]

export function SettingsLab() {
	const pageReference = useRef<HTMLDivElement>(null)
	useEffect(() => (pageReference.current === null ? undefined : revealSettingsTarget(pageReference.current)), [])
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
	const iconSize = useMemo(() => new RadioGroup<string, string>({ items: ICON_SIZE_KEYS, label: labelOf, value: writable<string | undefined>(() => shortcutIconSize(), (value) => shortcutIconSize.set(value as TIconSize)) }), [])
	const iconFlow = useMemo(() => new RadioGroup<string, string>({ items: ICON_FLOWS, label: labelOf, value: writable<string | undefined>(() => shortcutFlow(), (value) => shortcutFlow.set(value as TIconFlow)) }), [])
	const reopen = useMemo(() => new Switch({ value: reopenWindows }), [])
	const snap = useMemo(() => new Switch({ value: shortcutSnap }), [])
	return (
		<div ref={pageReference} className="page">
			<PageHeader title="Configurações" summary="Cada opção é um signal guardado no navegador; os controles headless escrevem direto nele e a mesa reage." />
			<div className="settings-columns">
			<AccountCard />
			<EnergyCard />
			<BackdropCard />
			<div className="card" data-settings="panel">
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
				<h3>Área de trabalho</h3>
				<Setting label="Tamanho dos ícones"><RadioGroupView control={iconSize} /></Setting>
				<Setting label="Organizar"><RadioGroupView control={iconFlow} /></Setting>
				<Setting label="Alinhar à grade"><SwitchView control={snap} label="Alinhar à grade" /></Setting>
				<p className="muted small">Nos atalhos: setas mudam a seleção (Shift soma), Enter abre, Delete remove, F2 renomeia, Ctrl+A seleciona todos e Esc limpa.</p>
				<div className="row"><button type="button" className="btn" onClick={() => alignShortcuts(deskArea())}>Alinhar agora</button></div>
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
				<Setting label="Reabrir janelas"><SwitchView control={reopen} label="Reabrir as janelas ao voltar" /></Setting>
				<p className="muted small">Guarda posição, tamanho e área das janelas; o conteúdo delas não.</p>
				<div className="row">
					<button type="button" className="btn" onClick={restoreDefaultShortcuts}>Restaurar atalhos padrão</button>
				</div>
			</div>
			<ResetCard />
			</div>
		</div>
	)
}
