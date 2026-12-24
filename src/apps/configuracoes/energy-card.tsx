import { useMemo } from 'react'
import { Slider, Switch } from '@lotexiu/typescript'
import { POWER_ACTIONS } from '@lotexiu/atlas/shell/system-actions'
import { keepAwake, lockAfterRest, REST_MINUTES, rest, restMinutes } from '@lotexiu/atlas/system/idle'
import { askOnOpen } from '@lotexiu/atlas/system/phase'
import { nightLight, nightWarmth, SCREEN_LIMITS, screenBrightness } from '@lotexiu/atlas/system/screen'
import { AppIcon } from '../../ui/app-icon'
import { SliderView, SwitchView } from '../../ui/controls'
import { Setting } from './setting'

const percent = (value: number) => `${Math.round(value * 100)}%`

export function EnergyCard() {
	const minutes = useMemo(() => new Slider({ min: REST_MINUTES.MINIMUM, max: REST_MINUTES.MAXIMUM, step: 1, value: restMinutes, format: (value) => (value === 0 ? 'nunca' : `${value} min`) }), [])
	const brightness = useMemo(() => new Slider({ min: SCREEN_LIMITS.BRIGHTNESS, max: 1, step: 0.05, value: screenBrightness, format: percent }), [])
	const warmth = useMemo(() => new Slider({ min: SCREEN_LIMITS.WARMTH, max: 1, step: 0.05, value: nightWarmth, format: percent }), [])
	const night = useMemo(() => new Switch({ value: nightLight }), [])
	const awake = useMemo(() => new Switch({ value: keepAwake }), [])
	const locks = useMemo(() => new Switch({ value: lockAfterRest }), [])
	const asks = useMemo(() => new Switch({ value: askOnOpen }), [])
	return (
		<div className="card">
			<h3>Tela e energia</h3>
			<Setting label="Brilho"><SliderView control={brightness} label="Brilho da tela" /></Setting>
			<Setting label="Luz noturna"><SwitchView control={night} label="Luz noturna" /></Setting>
			<Setting label="Calor da luz"><SliderView control={warmth} label="Calor da luz noturna" /></Setting>
			<Setting label="Descanso de tela"><SliderView control={minutes} label="Minutos até o descanso de tela" /></Setting>
			<Setting label="Pedir senha ao voltar"><SwitchView control={locks} label="Pedir senha ao voltar do descanso" /></Setting>
			<Setting label="Manter a tela acesa"><SwitchView control={awake} label="Manter a tela acesa" /></Setting>
			<Setting label="Tela de entrada ao abrir"><SwitchView control={asks} label="Tela de entrada ao abrir" /></Setting>
			<div className="row" style={{ gap: 6 }}>
				<button type="button" className="btn" data-size="small" onClick={rest}>Ver o descanso</button>
				{POWER_ACTIONS.map((action) => <button key={action.id} type="button" className="btn" data-size="small" onClick={action.run}><AppIcon name={action.icon} size={14} /> {action.title}</button>)}
			</div>
		</div>
	)
}
