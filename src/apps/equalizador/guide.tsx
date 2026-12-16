import { BIQUAD_GAIN_TYPES, LinearScale, LogScale, PathBuilder } from '@lotexiu/typescript'
import type { TBiquadType } from '@lotexiu/typescript'
import { frequencyRange, responseOf } from './filters'
import { CONTROL_GUIDE, REGIONS, TYPE_GUIDE } from './guide-texts'
import { LIMITS } from './limits'
import { RECIPES } from './presets'
import type { TRecipe } from './presets'

const SHAPE = { width: 260, height: 70, samples: 80 }
const FREQUENCIES = frequencyRange(SHAPE.samples)

function FilterShape({ type }: { type: TBiquadType }) {
	const narrow = type === 'peaking' || type === 'notch'
	const response = responseOf([{ type, frequency: 1000, gain: BIQUAD_GAIN_TYPES.includes(type) ? 9 : 0, quality: narrow ? 1.5 : 0.7, slope: 1, solo: false, mute: false }], FREQUENCIES)
	const frequencyAxis = new LogScale([LIMITS.frequency.minimum, LIMITS.frequency.maximum], [0, SHAPE.width])
	const gainAxis = new LinearScale([-24, 12], [SHAPE.height, 0], { clamp: true })
	const path = PathBuilder.polygon(response.map((value, index) => ({ x: frequencyAxis.map(FREQUENCIES[index]), y: gainAxis.map(value) })), false)
	return (
		<svg viewBox={`0 0 ${SHAPE.width} ${SHAPE.height}`} role="img" aria-label={`Formato do filtro ${TYPE_GUIDE[type].label}`} style={{ width: '100%', display: 'block' }}>
			<line x1="0" x2={SHAPE.width} y1={gainAxis.map(0)} y2={gainAxis.map(0)} stroke="var(--outline)" />
			<path d={path} fill="none" stroke="var(--accent)" strokeWidth="3" />
		</svg>
	)
}

export function Guide({ onApply }: { onApply: (recipe: TRecipe) => void }) {
	return (
		<div style={{ display: 'grid', gap: 'var(--gap)' }}>
			<p className="muted small">Um equalizador é uma fila de filtros. Cada banda é um filtro: a frequência diz onde ele atua, o tipo diz o formato, o ganho diz quanto aumenta ou reduz e o Q diz quão estreito ele é.</p>
			<p className="muted small">A curva é calculada pelo BiquadUtils com as fórmulas do Web Audio, então o desenho é o que se ouve. Puxe a linha para criar uma banda, role para mudar o Q e use Delete para remover.</p>
			<h3>Tipos de filtro</h3>
			<div className="grid equalizer-cards">
				{(Object.keys(TYPE_GUIDE) as TBiquadType[]).map((type) => (
					<div key={type} className="card">
						<h3>{TYPE_GUIDE[type].label}</h3>
						<FilterShape type={type} />
						<p className="small">{TYPE_GUIDE[type].does}</p>
						<p className="muted small"><b>Lembra:</b> {TYPE_GUIDE[type].reminds}</p>
						<p className="muted small"><b>Bom para:</b> {TYPE_GUIDE[type].goodFor}</p>
					</div>
				))}
			</div>
			<h3>Receitas para ouvir</h3>
			<p className="muted small">Aplicar uma receita troca todas as bandas. Dá para desfazer em “Desfazer preset”.</p>
			<div className="grid equalizer-cards">
				{RECIPES.map((recipe) => (
					<div key={recipe.name} className="card">
						<h3>{recipe.name}</h3>
						<p className="muted small">{recipe.description}</p>
						<button type="button" className="btn" data-size="small" onClick={() => onApply(recipe)}>Aplicar</button>
					</div>
				))}
			</div>
			<h3>Regiões de frequência</h3>
			<div className="card">
				{REGIONS.map((region) => (
					<p key={region.name} className="small"><b>{region.range} · {region.name}.</b> {region.description}</p>
				))}
			</div>
			<h3>Controles e atalhos</h3>
			<div className="card">
				{CONTROL_GUIDE.map(([name, description]) => (
					<p key={name} className="small"><b>{name}.</b> {description}</p>
				))}
			</div>
		</div>
	)
}
