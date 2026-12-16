import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Tabs, signal } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { TabsView } from '../../ui/navigation-controls'
import { PageHeader } from '../../ui/page-header'
import { BandBar } from './band-bar'
import { BandPanel } from './band-panel'
import { ComparePanel } from './compare-panel'
import { EqualizerEngine } from './engine'
import { filtersFor } from './filters'
import { GeneralPanel } from './general-panel'
import { Guide } from './guide'
import { ResponseGraph } from './response-graph'
import { SPECTRUM_RATES } from './limits'
import { SourceBar } from './source-bar'
import { Spectrum } from './spectrum'
import { applyBands, equalizerBands, equalizerComparison, equalizerEnabled, equalizerPreamp, hearingComparison } from './state'
import { useSources } from './use-sources'

export function EqualizerLab() {
	const engine = useMemo(() => new EqualizerEngine(), [])
	const volumeValue = useMemo(() => signal(0.6), [])
	const spectrumShown = useMemo(() => signal(true), [])
	const spectrumRate = useMemo(() => signal<string | undefined>(String(SPECTRUM_RATES[1])), [])
	const sections = useMemo(() => new Tabs<unknown, string>({ items: [{ value: 'studio', label: 'Estúdio' }, { value: 'guide', label: 'Guia e receitas' }] }), [])
	const screenReference = useRef<HTMLDivElement>(null)
	const [message, setMessage] = useState('Escolha uma fonte de som.')
	const report = useCallback((text: string) => setMessage(text), [])
	const sources = useSources(engine, report)
	const bands = useReactive(equalizerBands)
	const preamp = useReactive(equalizerPreamp)
	const enabled = useReactive(equalizerEnabled)
	const comparison = useReactive(equalizerComparison)
	const hearing = useReactive(hearingComparison)
	const volume = useReactive(volumeValue)
	const showSpectrum = useReactive(spectrumShown)
	const rate = useReactive(spectrumRate)

	useEffect(() => {
		engine.open()
		return () => engine.dispose()
	}, [engine])
	useEffect(() => {
		const heard = hearing && comparison !== undefined ? comparison : { bands, preamp }
		engine.apply({ filters: enabled ? filtersFor(heard.bands) : [], preamp: enabled ? heard.preamp : 0, volume })
	}, [engine, bands, preamp, enabled, comparison, hearing, volume])

	return (
		<div ref={screenReference} className="page equalizer">
			<PageHeader title="Equalizador" summary="A curva é calculada pelo BiquadUtils com as fórmulas do Web Audio, então o desenho é o que se ouve. Puxe a linha para criar uma banda, role para mudar o Q e use Delete para remover." />
			<div className="card">
				<SourceBar sources={sources} spectrumShown={spectrumShown} spectrumRate={spectrumRate} screenReference={screenReference} report={report} />
				<p className="muted small" role="status">{message}</p>
			</div>
			<TabsView control={sections} label="Seções do equalizador">
				{(section) =>
					section === 'guide' ? (
						<Guide
							onApply={(recipe) => {
								applyBands(recipe.bands)
								report(`Receita aplicada: ${recipe.name}.`)
								sections.choose('studio')
							}}
						/>
					) : (
						<div style={{ display: 'grid', gap: 'var(--gap)' }}>
							<div className="card">
								{showSpectrum && <Spectrum engine={engine} playing={sources.source !== null} framesPerSecond={Number(rate)} />}
								<ResponseGraph />
								<p className="muted small">No espectro, a área colorida é o som processado e a linha cinza o original. Na curva: linha grossa é o resultado, tracejado é só a banda selecionada, verde o original, pontilhado o alvo.</p>
								<ComparePanel report={report} />
							</div>
							<div className="grid equalizer-panels">
								<BandPanel />
								<GeneralPanel volume={volumeValue} report={report} />
							</div>
							<BandBar report={report} />
						</div>
					)
				}
			</TabsView>
		</div>
	)
}
