import { useReactive } from '@lotexiu/react'
import { EFFECT_CHOICES, NO_EFFECT, chooseEffect, mouseEffect } from '@lotexiu/atlas/effects/registry'

export function EffectPicker() {
	const current = useReactive(mouseEffect)
	const choices = [{ id: NO_EFFECT, label: 'Nenhum', description: 'Sem física no fundo.', libraries: [] as readonly string[] }, ...EFFECT_CHOICES]
	const selected = choices.find((choice) => choice.id === current) ?? choices[0]
	return (
		<div className="grid" style={{ gap: 8 }}>
			<div className="row" style={{ gap: 4 }}>
				{choices.map((choice) => (
					<button key={choice.id} className="btn" data-size="small" data-kind={choice.id === current ? 'primary' : undefined} onClick={() => chooseEffect(choice.id)}>{choice.label}</button>
				))}
			</div>
			<p className="small muted">{selected.description}</p>
			<div className="row small">{selected.libraries.map((library) => <span key={library} className="badge">{library}</span>)}</div>
		</div>
	)
}
