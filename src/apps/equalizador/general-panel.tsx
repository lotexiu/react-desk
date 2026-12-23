import { useMemo } from 'react'
import type { TWritable } from '@lotexiu/typescript'
import { Slider } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { SliderView } from '../../ui/controls'
import { headroomFor, peakOf, activeBands } from '@lotexiu/atlas/apps/equalizador/filters'
import { LIMITS } from '@lotexiu/atlas/apps/equalizador/limits'
import { EqualizerNumber } from './number-field'
import { linearSteps } from '@lotexiu/atlas/apps/equalizador/steps'
import { equalizerBands, equalizerPreamp } from '@lotexiu/atlas/apps/equalizador/state'

export function GeneralPanel({ volume, report }: { volume: TWritable<number>; report: (message: string) => void }) {
	const bands = useReactive(equalizerBands)
	const preamp = useReactive(equalizerPreamp)
	const preampSlider = useMemo(() => new Slider({ min: LIMITS.preamp.minimum, max: LIMITS.preamp.maximum, step: 0.5, value: equalizerPreamp, format: (value) => `${value} dB` }), [])
	const volumeSlider = useMemo(() => new Slider({ min: 0, max: 1, step: 0.01, value: volume, format: (value) => `${Math.round(value * 100)}%` }), [volume])
	const peak = peakOf(activeBands(bands), preamp)

	const avoidClipping = () => {
		const next = headroomFor(activeBands(bands))
		equalizerPreamp.set(next)
		report(`Entrada ajustada para ${next} dB.`)
	}

	return (
		<div className="card">
			<div className="row equalizer-line" data-typed title="Volume antes dos filtros">
				<span className="small equalizer-label">Entrada</span>
				<div className="grow"><SliderView control={preampSlider} label="Entrada" /></div>
				<EqualizerNumber label="Entrada em dB" options={{ value: equalizerPreamp, min: LIMITS.preamp.minimum, max: LIMITS.preamp.maximum, stepper: linearSteps(0.5, 1) }} />
			</div>
			<div className="row equalizer-line">
				<span className="small equalizer-label">Volume</span>
				<div className="grow"><SliderView control={volumeSlider} label="Volume" /></div>
			</div>
			<div className="row">
				<button type="button" className="btn" data-size="small" onClick={avoidClipping}>Evitar estouro</button>
				<span className="badge" role="status" data-tone={peak > 0.05 ? 'danger' : 'success'}>{peak > 0.05 ? `pico +${peak.toFixed(1)} dB: estoura` : `pico ${Math.min(peak, 0).toFixed(1)} dB: ok`}</span>
			</div>
		</div>
	)
}
