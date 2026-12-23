import { useMemo } from 'react'
import { ChevronLeft, ChevronRight, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { Select, Slider, computed } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { SelectView } from '../../ui/choice-controls'
import { SliderView } from '../../ui/controls'
import { TYPE_GUIDE, regionOf } from '@lotexiu/atlas/apps/equalizador/guide-texts'
import { BAND_KIND_KEYS, BAND_KINDS, hasSlope, usesControl } from '@lotexiu/atlas/apps/equalizador/kinds'
import { LIMITS } from '@lotexiu/atlas/apps/equalizador/limits'
import { EqualizerNumber } from './number-field'
import { linearSteps, semitoneSteps } from '@lotexiu/atlas/apps/equalizador/steps'
import { addBand, equalizerBands, equalizerSelected, formatFrequency, frequencyOfPitch, removeBand, resetBand, selectBand, selectedFrequency, selectedGain, selectedKey, selectedPitch, selectedQuality, selectedSlope, selectedType, selectedWidth, updateBand } from '@lotexiu/atlas/apps/equalizador/state'

export function BandPanel() {
	const bands = useReactive(equalizerBands)
	const selected = useReactive(equalizerSelected)
	const chooser = useMemo(() => new Select<unknown, string>({ items: computed(() => equalizerBands().map((band, index) => ({ value: String(index), label: `Banda ${index + 1} · ${formatFrequency(band.frequency)}` }))), value: selectedKey }), [])
	const type = useMemo(() => new Select<unknown, string>({ items: BAND_KIND_KEYS.map((value) => ({ value, label: BAND_KINDS[value].label })), value: selectedType }), [])
	const slope = useMemo(() => new Select<unknown, string>({ items: [1, 2, 3, 4].map((value) => ({ value: String(value), label: `Slope x${value}` })), value: selectedSlope }), [])
	const frequency = useMemo(() => new Slider({ min: 0, max: 1, step: 0.005, value: selectedPitch, format: (ratio) => formatFrequency(frequencyOfPitch(ratio)) }), [])
	const gain = useMemo(() => new Slider({ min: LIMITS.gain.minimum, max: LIMITS.gain.maximum, step: 0.5, value: selectedGain, format: (value) => `${value} dB` }), [])
	const width = useMemo(() => new Slider({ min: LIMITS.width.minimum, max: LIMITS.width.maximum, step: 0.1, value: selectedWidth, format: (value) => `${value} oit.` }), [])
	const quality = useMemo(() => new Slider({ min: LIMITS.sliderQuality.minimum, max: LIMITS.sliderQuality.maximum, step: 0.1, value: selectedQuality, format: (value) => value.toFixed(2) }), [])

	const band = bands[selected]
	const region = regionOf(band.frequency)
	const guide = TYPE_GUIDE[band.type]

	return (
		<div className="card">
			<div className="row equalizer-line">
				<button type="button" className="btn" data-icon aria-label="Banda anterior" onClick={() => selectBand(selected - 1)}><ChevronLeft size={16} aria-hidden /></button>
				<div className="grow"><SelectView control={chooser} label="Banda" /></div>
				<button type="button" className="btn" data-icon aria-label="Próxima banda" onClick={() => selectBand(selected + 1)}><ChevronRight size={16} aria-hidden /></button>
			</div>
			<div className="row equalizer-line" title={`${guide.label}. ${guide.does} Lembra: ${guide.reminds} Bom para: ${guide.goodFor}`}>
				<div className="grow"><SelectView control={type} label="Tipo de filtro" /></div>
				<div className="equalizer-short" data-off={hasSlope(band.type) ? undefined : ''} inert={!hasSlope(band.type)}><SelectView control={slope} label="Slope" /></div>
			</div>
			<div className="row equalizer-line" data-typed data-off={usesControl(band.type, 'frequency') ? undefined : ''} inert={!usesControl(band.type, 'frequency')}>
				<span className="small equalizer-label">Freq.</span>
				<div className="grow"><SliderView control={frequency} label="Frequência" /></div>
				<EqualizerNumber label="Frequência em Hz" options={{ value: selectedFrequency, min: LIMITS.storedFrequency.minimum, max: LIMITS.storedFrequency.maximum, stepper: semitoneSteps }} />
			</div>
			<div className="row equalizer-line" data-typed data-off={usesControl(band.type, 'gain') ? undefined : ''} inert={!usesControl(band.type, 'gain')}>
				<span className="small equalizer-label">Ganho</span>
				<div className="grow"><SliderView control={gain} label="Ganho" /></div>
				<EqualizerNumber label="Ganho em dB" options={{ value: selectedGain, min: LIMITS.gain.minimum, max: LIMITS.gain.maximum, stepper: linearSteps(0.1, 1) }} />
			</div>
			<div className="row equalizer-line" data-typed data-off={usesControl(band.type, 'quality') ? undefined : ''} inert={!usesControl(band.type, 'quality')}>
				<span className="small equalizer-label">Q</span>
				<div className="grow"><SliderView control={quality} label="Q" /></div>
				<EqualizerNumber label="Valor do Q" options={{ value: selectedQuality, min: LIMITS.quality.minimum, max: LIMITS.quality.maximum, stepper: linearSteps(0.01, 0.1) }} />
			</div>
			<div className="row equalizer-line" data-typed data-off={usesControl(band.type, 'width') ? undefined : ''} inert={!usesControl(band.type, 'width')}>
				<span className="small equalizer-label">Width</span>
				<div className="grow"><SliderView control={width} label="Width em oitavas" /></div>
				<EqualizerNumber label="Width em oitavas" options={{ value: selectedWidth, min: LIMITS.width.minimum, max: LIMITS.width.maximum, stepper: linearSteps(0.1, 1) }} />
			</div>
			<div className="row">
				<button type="button" className="btn" data-size="small" aria-pressed={band.solo} data-kind={band.solo ? 'primary' : undefined} onClick={() => updateBand(selected, { solo: !band.solo })}>Solo</button>
				<button type="button" className="btn" data-size="small" aria-pressed={band.mute} data-kind={band.mute ? 'primary' : undefined} onClick={() => updateBand(selected, { mute: !band.mute })}>Mute</button>
				<button type="button" className="btn" data-size="small" data-icon aria-label="Resetar a banda" title="Resetar a banda" onClick={() => resetBand(selected)}><RotateCcw size={14} aria-hidden /></button>
				<button type="button" className="btn" data-size="small" data-icon aria-label="Remover a banda" title="Remover a banda" onClick={() => removeBand(selected)} disabled={bands.length <= 1}><Trash2 size={14} aria-hidden /></button>
				<button type="button" className="btn" data-size="small" onClick={() => addBand(1000, 0)} disabled={bands.length >= LIMITS.bands}><Plus size={14} aria-hidden /> Banda</button>
			</div>
			<div className="equalizer-about">
				<p className="muted small"><b>{region.name}</b> ({region.range}). {region.description}</p>
				<p className="muted small"><b>{guide.label}.</b> {guide.does}</p>
			</div>
		</div>
	)
}
