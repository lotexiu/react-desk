import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Tabs, signal } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { TabsView } from '../../ui/navigation-controls'
import { BandBar } from './band-bar'
import { BandPanel } from './band-panel'
import { ComparePanel } from './compare-panel'
import { EqualizerEngine } from '@lotexiu/atlas/apps/equalizador/engine'
import { activeBands } from '@lotexiu/atlas/apps/equalizador/filters'
import { GeneralPanel } from './general-panel'
import { Guide } from './guide'
import { ResponseGraph } from './response-graph'
import { DEFAULT_VOLUME, SPECTRUM_RATES } from '@lotexiu/atlas/apps/equalizador/limits'
import { SourceBar } from './source-bar'
import { Spectrum } from './spectrum'
import { applyBands, equalizerBands, equalizerComparison, equalizerEnabled, equalizerPreamp, hearingComparison } from '@lotexiu/atlas/apps/equalizador/state'
import { useSources } from './use-sources'

export function EqualizerLab() {
	const engine = useMemo(() => new EqualizerEngine(), [])
	const volumeValue = useMemo(() => signal(DEFAULT_VOLUME), [])
	const spectrumShown = useMemo(() => signal(true), [])
	const spectrumRate = useMemo(() => signal<string | undefined>(String(SPECTRUM_RATES[0])), [])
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
		engine.apply({ bands: enabled ? activeBands(heard.bands) : [], preamp: enabled ? heard.preamp : 0, volume })
	}, [engine, bands, preamp, enabled, comparison, hearing, volume])

	return (
		<div ref={screenReference} className="equalizer">
			<TabsView control={sections} label="Seções do equalizador">
				{(section) =>
					section === 'guide' ? (
						<div className="equalizer-guide">
							<Guide
								onApply={(recipe) => {
									applyBands(recipe.bands)
									report(`Receita aplicada: ${recipe.name}.`)
									sections.choose('studio')
								}}
							/>
						</div>
					) : (
						<div className="equalizer-studio">
							<SourceBar sources={sources} spectrumShown={spectrumShown} spectrumRate={spectrumRate} screenReference={screenReference} report={report} message={message} />
							<div className="equalizer-main">
								<div className="equalizer-graphs">
									{showSpectrum && (
										<div className="card equalizer-graph">
											<p className="equalizer-legend">
												<span style={{ color: 'var(--accent)' }}>━ processado</span>
												<span className="muted">━ original</span>
												<span className="muted">espectro do que está tocando</span>
											</p>
											<div className="equalizer-plot">
												<Spectrum engine={engine} playing={sources.source !== null} framesPerSecond={Number(rate)} />
											</div>
										</div>
									)}
									<div className="card equalizer-graph equalizer-curve">
										<p className="equalizer-legend">
											<span style={{ color: 'var(--success)' }}>━ original</span>
											<span style={{ color: 'var(--accent)' }}>━ com todas as bandas</span>
											<span className="muted">┅ só a selecionada</span>
										</p>
										<ResponseGraph />
										<ComparePanel report={report} />
									</div>
								</div>
								<div className="equalizer-side">
									<BandPanel />
									<GeneralPanel volume={volumeValue} report={report} />
								</div>
							</div>
							<BandBar report={report} />
						</div>
					)
				}
			</TabsView>
		</div>
	)
}
