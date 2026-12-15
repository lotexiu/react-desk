import { useMemo } from 'react'
import { Tabs } from '@lotexiu/typescript'
import { TabsView } from '../../ui/navigation-controls'
import { ChoiceSection } from './choice-section'
import { NavigationSection } from './navigation-section'
import { OverlaySection } from './overlay-section'
import { TextSection } from './text-section'
import { ToggleSection } from './toggle-section'

const SECTIONS: Readonly<Record<string, () => React.ReactNode>> = {
	toggle: () => <ToggleSection />,
	choice: () => <ChoiceSection />,
	navigation: () => <NavigationSection />,
	overlay: () => <OverlaySection />,
	text: () => <TextSection />,
}

export function ControlsLab() {
	const sections = useMemo(
		() => new Tabs<unknown, string>({
			items: [
				{ value: 'toggle', label: 'Alternância' },
				{ value: 'choice', label: 'Escolha' },
				{ value: 'navigation', label: 'Navegação' },
				{ value: 'overlay', label: 'Sobreposição' },
				{ value: 'text', label: 'Texto' },
			],
		}),
		[]
	)
	return (
		<div className="page">
			<div>
				<h1>Controles headless</h1>
				<p className="muted small">Cada controle abaixo é só estado e regras: quem desenha é este app. À direita, os atributos que o controle entrega em tempo real.</p>
			</div>
			<TabsView control={sections} label="Famílias de controles">
				{(key) => SECTIONS[key]()}
			</TabsView>
		</div>
	)
}
