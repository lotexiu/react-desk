import { useMemo } from 'react'
import { useReactive } from '@lotexiu/react'
import { createBackdropControls } from '@lotexiu/atlas/apps/configuracoes/backdrop-controls'
import { backdropSummary } from '@lotexiu/atlas/render/backdrop-pace'
import { RadioGroupView, SliderView, SwitchView } from '../../ui/controls'
import { Setting } from './setting'

export function BackdropCard() {
	const controls = useMemo(() => createBackdropControls(), [])
	const summary = useReactive(backdropSummary)
	return (
		<div className="card" data-settings="backdrop">
			<h3>Fundo animado</h3>
			<Setting label="Limite de quadros"><SliderView control={controls.frames} label="Limite de quadros por segundo do fundo" /></Setting>
			<Setting label="Resolução"><SliderView control={controls.resolution} label="Resolução do fundo" /></Setting>
			<Setting label="Janela maximizada"><RadioGroupView control={controls.covered} label="Com uma janela maximizada" /></Setting>
			<Setting label="Navegador sem foco"><RadioGroupView control={controls.away} label="Com o navegador sem foco" /></Setting>
			<Setting label="Aliviar se travar"><SwitchView control={controls.adapts} label="Reduzir o fundo quando a mesa perde quadros" /></Setting>
			<Setting label="Som do fundo"><SwitchView control={controls.sound} label="Tocar o som do fundo" /></Setting>
			<Setting label="Volume do fundo"><SliderView control={controls.volume} label="Volume do som do fundo" /></Setting>
			<p className="muted small">{summary}</p>
		</div>
	)
}
