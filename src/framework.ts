import { createFeedbackTargets } from '@lotexiu/atlas/apps/feedback/issue'
import { createHelpTopics } from '@lotexiu/atlas/apps/help/topics'
import type { TFramework } from '@lotexiu/atlas/core/framework'
import { createLibraryDescriber } from '@lotexiu/atlas/core/library-info'

const FRAMEWORK: TFramework = {
	id: 'react',
	name: 'React',
	reactiveReader: { name: 'useReactive', summary: 'Lê um signal dentro de um componente e reage às mudanças.' },
	help: {
		adapterRole: 'hooks finos que ligam tudo ao React.',
		readingParagraph: 'Em componentes, leia com useReactive(signal): ele inscreve o componente e devolve o valor atual.',
		readingCode: 'const value = useReactive(double)',
		lifecycleSection: { heading: 'Cuidado com o React Compiler', paragraphs: ['O compilador guarda em cache o que não depende de props ou estado. Ler um signal direto no corpo do componente congela o valor; por isso os hooks da lib usam a diretiva “use no memo”, e no app sempre se lê com useReactive ou useTracked.'] },
		windowBinding: 'No React, useWindowFrame faz isso e devolve as props de cada parte.',
		windowCode: `const parts = useWindowFrame(frame, rootRef)
<header {...parts.titlebar}>…</header>`,
		controlCode: '<div {...usePart(() => volume.parts.thumb())} onKeyDown={volume.keydown} />',
		virtualCode: 'const { items, totalSize } = useVirtualizer(rows, containerRef)',
		panZoomBinding: 'o hook usePanZoom entrega as props ao React',
		panZoomCode: 'const props = usePanZoom(view, viewportRef)',
	},
}

export const HELP_TOPICS = createHelpTopics(FRAMEWORK)
export const HELP_BY_ID = new Map(HELP_TOPICS.map((topic) => [topic.id, topic]))
export const FEEDBACK_TARGETS = createFeedbackTargets(FRAMEWORK)
export const describeLibrary = createLibraryDescriber(FRAMEWORK)
