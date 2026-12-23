import { useMemo } from 'react'
import { ChevronDown } from 'lucide-react'
import { Disclosure, Select, Switch, signal, writable } from '@lotexiu/typescript'
import { FileUtils } from '@lotexiu/dom'
import { usePart, useReactive } from '@lotexiu/react'
import { SelectView } from '../../ui/choice-controls'
import { SwitchView } from '../../ui/controls'
import { headroomFor } from '@lotexiu/atlas/apps/equalizador/filters'
import { readCurve, readEasyEffects } from '@lotexiu/atlas/apps/equalizador/formats'
import { PRESETS } from '@lotexiu/atlas/apps/equalizador/presets'
import { currentSetting, equalizerComparison, hearingComparison, measurementCurve, originalShown, selectedLineShown, targetCurve } from '@lotexiu/atlas/apps/equalizador/state'
import type { TComparison, TCurvePoint } from '@lotexiu/atlas/apps/equalizador/types'

const NONE = 'none'
const SNAPSHOT = 'snapshot'
const FILE = 'file'

function compareWith(comparison: TComparison | undefined) {
	equalizerComparison.set(comparison)
	if (comparison === undefined) hearingComparison.set(false)
}

export function ComparePanel({ report }: { report: (message: string) => void }) {
	const disclosure = useMemo(() => new Disclosure(), [])
	const trigger = usePart(() => disclosure.parts.trigger(), [disclosure])
	const content = usePart(() => disclosure.parts.content(), [disclosure])
	const open = useReactive(disclosure.value)
	const measurement = useReactive(measurementCurve)
	const target = useReactive(targetCurve)
	const original = useMemo(() => new Switch({ value: originalShown }), [])
	const selectedLine = useMemo(() => new Switch({ value: selectedLineShown }), [])

	const other = useMemo(() => {
		const chosen = signal<string | undefined>(NONE)
		const loadFile = async () => {
			const file = await FileUtils.choose({ accept: '.json,application/json' })
			if (file === undefined) return
			try {
				const { bands, preamp } = readEasyEffects(await file.text())
				compareWith({ name: file.name.replace(/\.json$/i, ''), bands, preamp })
				chosen.set(FILE)
				report(`Comparando com ${file.name}. A linha tracejada curta é o outro preset.`)
			} catch {
				report('Não consegui ler esse preset.')
			}
		}
		const choose = (key: string | undefined) => {
			if (key === undefined) return
			if (key === FILE) {
				void loadFile()
				return
			}
			chosen.set(key)
			if (key === NONE) compareWith(undefined)
			else if (key === SNAPSHOT) compareWith({ name: 'foto salva', ...currentSetting() })
			else compareWith({ name: PRESETS[key].label, bands: PRESETS[key].bands, preamp: headroomFor(PRESETS[key].bands) })
		}
		const items = [
			{ value: NONE, label: 'Comparar com: nada' },
			{ value: SNAPSHOT, label: 'Foto da configuração atual' },
			{ value: FILE, label: 'Um arquivo .json…' },
			...Object.entries(PRESETS).map(([value, { label }]) => ({ value, label })),
		]
		return new Select<unknown, string>({ items, value: writable<string | undefined>(() => chosen(), choose) })
	}, [report])

	const loadCurve = async (apply: (curve: readonly TCurvePoint[]) => void, explanation: string) => {
		const file = await FileUtils.choose({ accept: '.txt,.csv' })
		if (file === undefined) return
		try {
			apply(readCurve(await file.text()))
			report(explanation)
		} catch {
			report('Não consegui ler a curva. Use um .txt ou .csv com frequência e dB em cada linha.')
		}
	}

	const clearCurves = () => {
		measurementCurve.set(undefined)
		targetCurve.set(undefined)
	}

	return (
		<div className="equalizer-compare">
			<button type="button" {...trigger} className="btn" data-size="small" onClick={disclosure.toggle}>
				Comparar <ChevronDown size={14} aria-hidden />
			</button>
			<div {...content}>
				{open && (
					<div className="card equalizer-compare-panel">
						<div className="row">
							<span className="small">Linha original</span>
							<SwitchView control={original} label="Mostrar linha original" />
							<span className="small">Banda selecionada</span>
							<SwitchView control={selectedLine} label="Mostrar só a banda selecionada" />
							<div className="equalizer-wide"><SelectView control={other} label="Outro preset" /></div>
						</div>
						<div className="row">
							<button type="button" className="btn" data-size="small" onClick={() => void loadCurve((curve) => measurementCurve.set(curve), 'Medição carregada: a linha original agora é o seu fone.')}>Carregar medição do fone…</button>
							<button type="button" className="btn" data-size="small" onClick={() => void loadCurve((curve) => targetCurve.set(curve), 'Alvo carregado: aproxime a linha do resultado da linha pontilhada.')}>Carregar curva alvo…</button>
							{(measurement !== undefined || target !== undefined) && <button type="button" className="btn" data-size="small" onClick={clearCurves}>Remover medição e alvo</button>}
						</div>
						<p className="muted small">Medição e alvo: arquivo .txt ou .csv com frequência e dB em cada linha.</p>
					</div>
				)}
			</div>
		</div>
	)
}
