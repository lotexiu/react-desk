import { useEffect, useMemo, useRef, useState } from 'react'
import { FileAudio, Mic, MonitorSpeaker, Music, Plus, Square, Trash2 } from 'lucide-react'
import { BIQUAD_GAIN_TYPES, Select, Slider, Switch, signal } from '@lotexiu/typescript'
import type { TBiquadType } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { SelectView } from '../../ui/choice-controls'
import { SliderView, SwitchView } from '../../ui/controls'
import { PageHeader } from '../../ui/page-header'
import { EqualizerEngine } from './engine'
import { PRESETS } from './presets'
import { ResponseGraph } from './response-graph'
import { Spectrum } from './spectrum'
import { LIMITS, addBand, equalizerBands, equalizerEnabled, equalizerPreamp, equalizerSelected, formatFrequency, frequencyOfPitch, removeBand, selectedGain, selectedPitch, selectedPreset, selectedQuality, selectedType } from './state'

type TSource = 'demo' | 'file' | 'microphone' | 'tab'

const TYPE_LABELS: Readonly<Record<TBiquadType, string>> = {
	peaking: 'Sino',
	lowshelf: 'Prateleira grave',
	highshelf: 'Prateleira aguda',
	lowpass: 'Passa-baixa',
	highpass: 'Passa-alta',
	notch: 'Rejeita-faixa',
	bandpass: 'Passa-faixa',
	allpass: 'Passa-tudo',
}

const SOURCE_MESSAGES: Readonly<Record<TSource, string>> = {
	demo: 'Tocando um loop sintetizado no navegador.',
	file: 'Tocando o arquivo escolhido em repetição. Nada é enviado para fora do navegador.',
	microphone: 'Ouvindo o microfone. O retorno fica mudo para não microfonar; ligue só com fone.',
	tab: 'Captando outra aba. Se ouvir o som dobrado, abaixe o volume da aba original.',
}

const RAW_AUDIO = { echoCancellation: false, noiseSuppression: false, autoGainControl: false }

export function EqualizerLab() {
	const engine = useMemo(() => new EqualizerEngine(), [])
	const volumeValue = useMemo(() => signal(0.6), [])
	const monitorValue = useMemo(() => signal(false), [])
	const fileReference = useRef<HTMLInputElement>(null)
	const [source, setSource] = useState<TSource | null>(null)
	const [problem, setProblem] = useState<string | null>(null)
	const bands = useReactive(equalizerBands)
	const selected = useReactive(equalizerSelected)
	const preamp = useReactive(equalizerPreamp)
	const enabled = useReactive(equalizerEnabled)
	const volume = useReactive(volumeValue)
	const monitor = useReactive(monitorValue)

	const preset = useMemo(() => new Select<unknown, string>({ items: Object.entries(PRESETS).map(([value, entry]) => ({ value, label: entry.label })), value: selectedPreset }), [])
	const type = useMemo(() => new Select<unknown, string>({ items: Object.entries(TYPE_LABELS).map(([value, label]) => ({ value, label })), value: selectedType }), [])
	const frequency = useMemo(() => new Slider({ min: 0, max: 1, step: 0.005, value: selectedPitch, format: (ratio) => formatFrequency(frequencyOfPitch(ratio)) }), [])
	const gain = useMemo(() => new Slider({ min: LIMITS.gain.minimum, max: LIMITS.gain.maximum, step: 0.5, value: selectedGain, format: (value) => `${value} dB` }), [])
	const quality = useMemo(() => new Slider({ min: LIMITS.quality.minimum, max: LIMITS.quality.maximum, step: 0.1, value: selectedQuality, format: (value) => value.toFixed(2) }), [])
	const preampSlider = useMemo(() => new Slider({ min: LIMITS.preamp.minimum, max: LIMITS.preamp.maximum, step: 0.5, value: equalizerPreamp, format: (value) => `${value} dB` }), [])
	const volumeSlider = useMemo(() => new Slider({ min: 0, max: 1, step: 0.01, value: volumeValue, format: (value) => `${Math.round(value * 100)}%` }), [volumeValue])
	const power = useMemo(() => new Switch({ value: equalizerEnabled }), [])
	const monitorSwitch = useMemo(() => new Switch({ value: monitorValue }), [monitorValue])

	useEffect(() => () => engine.dispose(), [engine])
	useEffect(() => engine.apply({ bands, preamp, enabled, volume }), [engine, bands, preamp, enabled, volume])
	useEffect(() => {
		if (source === 'microphone') engine.setAudible(monitor)
	}, [engine, source, monitor])

	const stop = () => {
		engine.stop()
		setSource(null)
	}

	const start = async (next: TSource, begin: () => Promise<void>) => {
		setProblem(null)
		setSource(null)
		try {
			await begin()
			setSource(next)
		} catch (error) {
			engine.stop()
			setProblem(error instanceof Error ? error.message : 'Não foi possível abrir essa fonte de áudio.')
		}
	}

	const capture = () =>
		start('tab', async () => {
			const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: RAW_AUDIO })
			if (stream.getAudioTracks().length === 0) {
				stream.getTracks().forEach((track) => track.stop())
				throw new Error('A captura veio sem áudio. Escolha uma aba e marque a opção de compartilhar o áudio.')
			}
			await engine.listen(stream, true, stop)
		})

	const listen = () =>
		start('microphone', async () => {
			monitorValue.set(false)
			await engine.listen(await navigator.mediaDevices.getUserMedia({ audio: RAW_AUDIO }), false, stop)
		})

	const band = bands[selected]

	return (
		<div className="page">
			<PageHeader title="Equalizador" summary="A curva é calculada pelo BiquadUtils com as fórmulas do Web Audio, então o desenho é o que se ouve. Arraste os pontos, role para mudar o Q, clique duas vezes para criar ou remover." />
			<div className="card">
				<div className="row">
					<button type="button" className="btn" data-kind={source === 'demo' ? 'primary' : undefined} onClick={() => start('demo', () => engine.playDemo())}><Music size={16} aria-hidden /> Demonstração</button>
					<button type="button" className="btn" data-kind={source === 'file' ? 'primary' : undefined} onClick={() => fileReference.current?.click()}><FileAudio size={16} aria-hidden /> Arquivo</button>
					<button type="button" className="btn" data-kind={source === 'microphone' ? 'primary' : undefined} onClick={listen}><Mic size={16} aria-hidden /> Microfone</button>
					<button type="button" className="btn" data-kind={source === 'tab' ? 'primary' : undefined} onClick={capture}><MonitorSpeaker size={16} aria-hidden /> Outra aba</button>
					<button type="button" className="btn" onClick={stop} disabled={source === null}><Square size={16} aria-hidden /> Parar</button>
					<input
						ref={fileReference}
						type="file"
						accept="audio/*"
						hidden
						onChange={(event) => {
							const file = event.target.files?.[0]
							event.target.value = ''
							if (file !== undefined) void start('file', () => engine.playFile(file))
						}}
					/>
				</div>
				<p className="muted small" role="status">{problem ?? (source === null ? 'Escolha uma fonte de som.' : SOURCE_MESSAGES[source])}</p>
				{source === 'microphone' && <div className="row"><span className="small">Ouvir retorno</span><SwitchView control={monitorSwitch} label="Ouvir retorno do microfone" /></div>}
				<Spectrum engine={engine} playing={source !== null} />
				<ResponseGraph />
				<p className="muted small">No espectro, a área colorida é o som processado e a linha cinza o original. Na curva, o tracejado é só a banda selecionada.</p>
			</div>
			<div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
				<div className="card">
					<h3>Banda {selected + 1} de {bands.length}</h3>
					<SelectView control={type} label="Tipo de filtro" />
					<span className="small">Frequência</span>
					<SliderView control={frequency} label="Frequência" />
					{BIQUAD_GAIN_TYPES.includes(band.type) && <><span className="small">Ganho</span><SliderView control={gain} label="Ganho" /></>}
					<span className="small">Q (largura)</span>
					<SliderView control={quality} label="Q" />
					<div className="row">
						<button type="button" className="btn" data-size="small" onClick={() => addBand(1000, 0)} disabled={bands.length >= LIMITS.bands}><Plus size={14} aria-hidden /> Banda</button>
						<button type="button" className="btn" data-size="small" onClick={() => removeBand(selected)} disabled={bands.length <= 1}><Trash2 size={14} aria-hidden /> Remover</button>
					</div>
				</div>
				<div className="card">
					<h3>Geral</h3>
					<div className="row"><span className="small grow">Equalizador ligado</span><SwitchView control={power} label="Equalizador ligado" /></div>
					<span className="small">Preset</span>
					<SelectView control={preset} label="Preset" placeholder="Aplicar um preset…" />
					<span className="small">Entrada (antes dos filtros)</span>
					<SliderView control={preampSlider} label="Entrada" />
					<span className="small">Volume</span>
					<SliderView control={volumeSlider} label="Volume" />
				</div>
			</div>
		</div>
	)
}
