import { useMemo } from 'react'
import type { RefObject } from 'react'
import { AudioLines, FileAudio, Maximize, Mic, MonitorSpeaker, Music, RefreshCw, Square } from 'lucide-react'
import { Select, Switch } from '@lotexiu/typescript'
import type { TWritable } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { SelectView } from '../../ui/choice-controls'
import { SwitchView } from '../../ui/controls'
import { SPECTRUM_RATES } from '@lotexiu/atlas/apps/equalizador/limits'
import { equalizerComparison, equalizerEnabled, hearingComparison } from '@lotexiu/atlas/apps/equalizador/state'
import type { useSources } from './use-sources'

type TSourceBarProps = {
	sources: ReturnType<typeof useSources>
	spectrumShown: TWritable<boolean>
	spectrumRate: TWritable<string | undefined>
	screenReference: RefObject<HTMLDivElement | null>
	report: (message: string) => void
	message: string
}

export function SourceBar({ sources, spectrumShown, spectrumRate, screenReference, report, message }: TSourceBarProps) {
	const power = useMemo(() => new Switch({ value: equalizerEnabled }), [])
	const spectrum = useMemo(() => new Switch({ value: spectrumShown }), [spectrumShown])
	const monitor = useMemo(() => new Switch({ value: sources.monitor }), [sources.monitor])
	const rate = useMemo(() => new Select<unknown, string>({ items: SPECTRUM_RATES.map((value) => ({ value: String(value), label: `${value} fps` })), value: spectrumRate }), [spectrumRate])
	const comparison = useReactive(equalizerComparison)
	const hearing = useReactive(hearingComparison)
	const { source } = sources

	const choices = [
		{ key: 'demo', label: 'Demonstração', Icon: Music, choose: sources.playDemo },
		{ key: 'file', label: 'Arquivo', Icon: FileAudio, choose: sources.playFile },
		{ key: 'microphone', label: 'Microfone', Icon: Mic, choose: sources.listen },
		{ key: 'tab', label: 'Outra aba', Icon: MonitorSpeaker, choose: sources.captureTab },
	]

	const toggleScreen = () => {
		const change = document.fullscreenElement === null ? screenReference.current!.requestFullscreen() : document.exitFullscreen()
		change.catch(() => report('Tela cheia não disponível aqui.'))
	}

	return (
		<div className="card">
			<div className="row equalizer-tools">
				{choices.map(({ key, label, Icon, choose }) => (
					<button key={key} type="button" className="btn" data-size="small" data-kind={source === key ? 'primary' : undefined} onClick={() => void choose()}>
						<Icon size={16} aria-hidden /> {label}
					</button>
				))}
				<button type="button" className="btn" data-size="small" onClick={sources.stop} disabled={source === null}><Square size={16} aria-hidden /> Parar</button>
				<button type="button" className="btn" data-size="small" onClick={toggleScreen}><Maximize size={16} aria-hidden /> Tela cheia</button>
				{comparison !== undefined && (
					<button type="button" className="btn" data-size="small" aria-pressed={hearing} data-kind={hearing ? 'primary' : undefined} onClick={() => hearingComparison.set(!hearing)}>
						<AudioLines size={16} aria-hidden /> {hearing ? `Ouvindo: ${comparison.name}` : 'Ouvindo: o seu'}
					</button>
				)}
				<span className="small">EQ</span>
				<SwitchView control={power} label="Equalizador ligado" />
				<span className="small">Espectro</span>
				<SwitchView control={spectrum} label="Espectro ligado" />
				<div className="equalizer-short"><SelectView control={rate} label="Atualização do espectro" /></div>
				{source === 'microphone' && (
					<>
						<span className="small">Ouvir retorno</span>
						<SwitchView control={monitor} label="Ouvir retorno do microfone" />
						<div className="equalizer-wide"><SelectView control={sources.microphoneSelect} label="Microfone" /></div>
					</>
				)}
				{sources.canChooseOutput && (
					<>
						<div className="equalizer-wide"><SelectView control={sources.outputSelect} label="Saída de áudio" /></div>
						<button type="button" className="btn" data-size="small" data-icon aria-label="Listar saídas de áudio" title="Listar saídas de áudio" onClick={() => void sources.revealOutputs()}><RefreshCw size={14} aria-hidden /></button>
					</>
				)}
				<p className="muted small equalizer-message" role="status" title={message}>{message}</p>
			</div>
		</div>
	)
}
