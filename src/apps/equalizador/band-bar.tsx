import { useMemo, useRef } from 'react'
import type { KeyboardEvent } from 'react'
import { Copy, Download, Shuffle, Undo2, Upload } from 'lucide-react'
import { AnalogBandUtils, Select } from '@lotexiu/typescript'
import { FileUtils } from '@lotexiu/dom'
import { useReactive } from '@lotexiu/react'
import { SelectView } from '../../ui/choice-controls'
import { activeBands } from '@lotexiu/atlas/apps/equalizador/filters'
import { readEasyEffects, writeEasyEffects, writeEqualizerApo } from '@lotexiu/atlas/apps/equalizador/formats'
import { TYPE_GUIDE, regionOf } from '@lotexiu/atlas/apps/equalizador/guide-texts'
import { hasGain } from '@lotexiu/atlas/apps/equalizador/kinds'
import { LIMITS } from '@lotexiu/atlas/apps/equalizador/limits'
import { EqualizerNumber } from './number-field'
import { PRESETS } from '@lotexiu/atlas/apps/equalizador/presets'
import { applySetting, bandCount, currentSetting, distributeBands, equalizerBands, equalizerProfile, equalizerSelected, equalizerUndo, flattenGains, formatFrequency, removeBand, selectBand, selectedPreset, undoSetting } from '@lotexiu/atlas/apps/equalizador/state'
import type { TBand } from '@lotexiu/atlas/apps/equalizador/types'

const FILE_NAMES = { output: 'headset', input: 'microfone' } as const

const summaryOf = (band: TBand) => (hasGain(band.type) ? `${band.gain > 0 ? '+' : ''}${band.gain} dB` : TYPE_GUIDE[band.type].label)

export function BandBar({ report }: { report: (message: string) => void }) {
	const bands = useReactive(equalizerBands)
	const selected = useReactive(equalizerSelected)
	const previous = useReactive(equalizerUndo)
	const stripReference = useRef<HTMLDivElement>(null)
	const preset = useMemo(() => new Select<unknown, string>({ items: Object.entries(PRESETS).map(([value, { label }]) => ({ value, label })), value: selectedPreset }), [])
	const active = activeBands(bands)

	const load = async () => {
		const file = await FileUtils.choose({ accept: '.json,application/json' })
		if (file === undefined) return
		try {
			const loaded = readEasyEffects(await file.text())
			applySetting(loaded)
			const warning = loaded.otherMode === 0 ? '' : ` Há ${loaded.otherMode} banda(s) em outro modo; aqui elas são tratadas como RLC (BT).`
			report(`Preset ${file.name} carregado.${warning}`)
		} catch {
			report('Não consegui ler esse arquivo. Use um preset .json do Easy Effects que tenha equalizador.')
		}
	}

	const savePreset = () => {
		const profile = equalizerProfile()
		const name = `${FILE_NAMES[profile]}.json`
		FileUtils.download(name, writeEasyEffects(currentSetting(), profile), 'application/json')
		report(`${name} baixado. Importe nos presets de ${profile === 'input' ? 'entrada' : 'saída'} do Easy Effects.`)
	}

	const savePresetBiquad = () => {
		const profile = equalizerProfile()
		const name = `${FILE_NAMES[profile]}-biquad.json`
		FileUtils.download(name, writeEasyEffects(currentSetting(), profile, 'biquad'), 'application/json')
		report(`${name} baixado no modo APO (DR) do Easy Effects, só com filtros biquad. Importe nos presets de ${profile === 'input' ? 'entrada' : 'saída'}.`)
	}

	const convertToBiquad = () => {
		const { bands: converted, approximated } = AnalogBandUtils.toBiquad(bands)
		applySetting({ bands: converted, preamp: currentSetting().preamp })
		const warning = approximated === 0 ? ' A curva continua a mesma.' : ` ${approximated} banda(s) não têm equivalente exato em biquad (Bandpass, ou bordas além de 22 kHz) e ficaram aproximadas.`
		report(`Convertido para filtros biquad: ${converted.length} banda(s).${warning}`)
	}

	const saveApo = () => {
		const name = `${FILE_NAMES[equalizerProfile()]}-apo.txt`
		const { text, filters, skipped } = writeEqualizerApo(currentSetting())
		FileUtils.download(name, text)
		const skippedWarning = skipped === 0 ? '' : ` Ficaram de fora ${skipped} banda(s) de um tipo que não é convertido para APO; para elas use o .json.`
		const limitWarning = filters > LIMITS.bands ? ' Passou de 32 filtros, o limite do equalizador.' : ''
		report(`${name} baixado. No Easy Effects, abra o Equalizador e use “Import APO”.${skippedWarning}${limitWarning}`)
	}

	const copy = () => {
		navigator.clipboard.writeText(writeEasyEffects(currentSetting(), equalizerProfile())).then(
			() => report('Preset copiado.'),
			() => report('O navegador não deixou copiar. Use o botão “.json”.'),
		)
	}

	const removeFromStrip = (event: KeyboardEvent) => {
		if (event.key !== 'Delete' && event.key !== 'Backspace') return
		event.preventDefault()
		event.stopPropagation()
		removeBand(equalizerSelected())
		requestAnimationFrame(() => requestAnimationFrame(() => stripReference.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus({ preventScroll: true })))
	}

	return (
		<div className="card equalizer-dock">
			<div className="row equalizer-tools">
				<span className="small">Bandas</span>
				<EqualizerNumber label="Quantidade de bandas" options={{ value: bandCount, min: 1, max: LIMITS.bands, step: 1 }} />
				<button type="button" className="btn" data-size="small" title="Redistribui as frequências de 20 Hz a 20 kHz" onClick={distributeBands}>Distribuir</button>
				<button type="button" className="btn" data-size="small" onClick={flattenGains}>Zerar ganhos</button>
				<div className="equalizer-wide"><SelectView control={preset} label="Preset" placeholder="Personalizado" opensUpward /></div>
				{previous !== undefined && <button type="button" className="btn" data-size="small" onClick={undoSetting}><Undo2 size={14} aria-hidden /> Desfazer preset</button>}
				<button type="button" className="btn" data-size="small" onClick={() => void load()}><Upload size={14} aria-hidden /> Carregar</button>
				<button type="button" className="btn" data-size="small" title="Baixar preset para o Easy Effects" onClick={savePreset}><Download size={14} aria-hidden /> .json</button>
				<button type="button" className="btn" data-size="small" title="Reescreve as bandas só com filtros biquad (Bell, shelves, pass, notch); Ladder-pass vira dois shelves e a curva continua a mesma" onClick={convertToBiquad}><Shuffle size={14} aria-hidden /> Converter</button>
				<button type="button" className="btn" data-size="small" title="Baixar o preset no modo APO (DR) do Easy Effects, só com filtros biquad" onClick={savePresetBiquad}><Download size={14} aria-hidden /> Biquad</button>
				<button type="button" className="btn" data-size="small" title="Baixar no formato do Equalizer APO" onClick={saveApo}><Download size={14} aria-hidden /> APO</button>
				<button type="button" className="btn" data-size="small" title="Copiar o preset" onClick={copy}><Copy size={14} aria-hidden /> Copiar</button>
			</div>
			<div ref={stripReference} className="equalizer-strip" role="toolbar" aria-label="Bandas" onKeyDown={removeFromStrip}>
				{bands.map((band, index) => (
					<button
						key={index}
						type="button"
						className="btn equalizer-chip"
						data-kind={index === selected ? 'primary' : undefined}
						data-inactive={active.includes(band) ? undefined : ''}
						aria-pressed={index === selected}
						title={`Banda ${index + 1} · ${formatFrequency(band.frequency)} · ${regionOf(band.frequency).name}`}
						onClick={() => selectBand(index)}
					>
						<b>{index + 1}</b>
						<span>{formatFrequency(band.frequency)}</span>
						<span>{summaryOf(band)}</span>
					</button>
				))}
			</div>
		</div>
	)
}
