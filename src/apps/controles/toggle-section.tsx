import { useMemo } from 'react'
import { Checkbox, RadioGroup, Slider, Switch } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { CheckboxView, RadioGroupView, SliderView, SwitchView } from '../../ui/controls'
import { PartsInspector } from '../../ui/parts-inspector'
import { Showcase } from './Showcase'

const PLAN_LABELS: Readonly<Record<string, string>> = { basic: 'Básico', plus: 'Plus', pro: 'Pro' }

export function ToggleSection() {
	const notifications = useMemo(() => new Switch({ value: true }), [])
	const terms = useMemo(() => new Checkbox({ required: true }), [])
	const plan = useMemo(() => new RadioGroup<string, string>({ items: ['basic', 'plus', 'pro'], label: (key) => PLAN_LABELS[key], value: 'plus' }), [])
	const volume = useMemo(() => new Slider({ min: 0, max: 100, step: 5, largeStep: 20, value: 40, format: (value) => `${value}%` }), [])
	const notificationsValue = useReactive(notifications.value)
	const termsValue = useReactive(terms.value)
	const planValue = useReactive(plan.value)
	return (
		<div className="grid">
			<Showcase title="Switch" summary="Liga e desliga. Espaço e Enter alternam; o estado vai para aria-checked." inspector={<PartsInspector title={`valor: ${notificationsValue}`} value={notifications.value} parts={{ root: notifications.parts.root, thumb: notifications.parts.thumb }} />}>
				<div className="row"><SwitchView control={notifications} label="Notificações" /><span>{notificationsValue ? 'Ligado' : 'Desligado'}</span></div>
				<button className="btn" data-size="small" onClick={() => notifications.set(true)}>forçar ligado por código</button>
			</Showcase>
			<Showcase title="Checkbox" summary="Marcado, desmarcado ou misto. Exigir marcação mostra aria-required." inspector={<PartsInspector title={`valor: ${String(termsValue)}`} value={terms.value} parts={{ root: terms.parts.root }} />}>
				<CheckboxView control={terms} label="Aceito os termos" />
				<button className="btn" data-size="small" onClick={() => terms.set('mixed')}>marcar como misto</button>
			</Showcase>
			<Showcase title="RadioGroup" summary="Uma escolha entre várias; setas movem o foco e a seleção." inspector={<PartsInspector title={`valor: ${planValue}`} value={plan.value} parts={{ root: plan.parts.root }} />}>
				<RadioGroupView control={plan} />
			</Showcase>
			<Showcase title="Slider" summary="Setas, PageUp/PageDown, Home e End; o ponteiro arrasta a alça." inspector={<PartsInspector title="estado" value={volume.value} parts={{ root: volume.parts.root, thumb: volume.parts.thumb }} />}>
				<SliderView control={volume} label="Volume" />
			</Showcase>
		</div>
	)
}
