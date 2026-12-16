import { useMemo } from 'react'
import { ChevronLeft, ChevronRight, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { BIQUAD_GAIN_TYPES, Select, Slider, computed } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { SelectView } from '../../ui/choice-controls'
import { SliderView } from '../../ui/controls'
import { TYPE_GUIDE, regionOf } from './guide-texts'
import { LIMITS } from './limits'
import { NumberField } from './number-field'
import { addBand, equalizerBands, equalizerSelected, formatFrequency, frequencyOfPitch, removeBand, resetBand, selectBand, selectedGain, selectedKey, selectedPitch, selectedQuality, selectedSlope, selectedType, updateBand } from './state'

export function BandPanel() {
	const bands = useReactive(equalizerBands)
	const selected = useReactive(equalizerSelected)
	const chooser = useMemo(() => new Select<unknown, string>({ items: computed(() => equalizerBands().map((band, index) => ({ value: String(index), label: `Banda ${index + 1} · ${formatFrequency(band.frequency)} · ${TYPE_GUIDE[band.type].label}` }))), value: selectedKey }), [])
	const type = useMemo(() => new Select<unknown, string>({ items: Object.entries(TYPE_GUIDE).map(([value, { label }]) => ({ value, label })), value: selectedType }), [])
	const slope = useMemo(() => new Select<unknown, string>({ items: [1, 2, 3, 4].map((value) => ({ value: String(value), label: `Slope x${value}` })), value: selectedSlope }), [])
	const frequency = useMemo(() => new Slider({ min: 0, max: 1, step: 0.005, value: selectedPitch, format: (ratio) => formatFrequency(frequencyOfPitch(ratio)) }), [])
	const gain = useMemo(() => new Slider({ min: LIMITS.gain.minimum, max: LIMITS.gain.maximum, step: 0.5, value: selectedGain, format: (value) => `${value} dB` }), [])
	const quality = useMemo(() => new Slider({ min: LIMITS.quality.minimum, max: LIMITS.quality.maximum, step: 0.1, value: selectedQuality, format: (value) => value.toFixed(2) }), [])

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
			<div className="row equalizer-line">
				<div className="grow"><SelectView control={type} label="Tipo de filtro" /></div>
				<div className="equalizer-short"><SelectView control={slope} label="Slope" /></div>
			</div>
			<span className="small">Frequência (Hz)</span>
			<div className="row equalizer-line">
				<div className="grow"><SliderView control={frequency} label="Frequência" /></div>
				<NumberField label="Frequência em Hz" value={band.frequency} onCommit={(value) => updateBand(selected, { frequency: value })} />
			</div>
			{BIQUAD_GAIN_TYPES.includes(band.type) && (
				<>
					<span className="small">Ganho (dB)</span>
					<div className="row equalizer-line">
						<div className="grow"><SliderView control={gain} label="Ganho" /></div>
						<NumberField label="Ganho em dB" value={band.gain} onCommit={(value) => updateBand(selected, { gain: value })} />
					</div>
				</>
			)}
			<span className="small">Q (largura)</span>
			<div className="row equalizer-line">
				<div className="grow"><SliderView control={quality} label="Q" /></div>
				<NumberField label="Valor do Q" value={band.quality} onCommit={(value) => updateBand(selected, { quality: value })} />
			</div>
			<div className="row">
				<button type="button" className="btn" data-size="small" aria-pressed={band.solo} data-kind={band.solo ? 'primary' : undefined} onClick={() => updateBand(selected, { solo: !band.solo })}>Solo</button>
				<button type="button" className="btn" data-size="small" aria-pressed={band.mute} data-kind={band.mute ? 'primary' : undefined} onClick={() => updateBand(selected, { mute: !band.mute })}>Mute</button>
				<button type="button" className="btn" data-size="small" onClick={() => resetBand(selected)}><RotateCcw size={14} aria-hidden /> Resetar</button>
				<button type="button" className="btn" data-size="small" onClick={() => removeBand(selected)} disabled={bands.length <= 1}><Trash2 size={14} aria-hidden /> Remover</button>
				<button type="button" className="btn" data-size="small" onClick={() => addBand(1000, 0)} disabled={bands.length >= LIMITS.bands}><Plus size={14} aria-hidden /> Banda</button>
			</div>
			<p className="muted small"><b>{region.name}</b> ({region.range}). {region.description}</p>
			<p className="muted small" title={`Lembra: ${guide.reminds} Bom para: ${guide.goodFor}`}><b>{guide.label}.</b> {guide.does}</p>
		</div>
	)
}
