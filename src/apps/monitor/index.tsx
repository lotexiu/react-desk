import { useMemo } from 'react'
import { Tabs } from '@lotexiu/typescript'
import { TabsView } from '../../ui/navigation-controls'
import { Benchmarks } from './benchmarks-tab'
import { Overview } from './overview'
import { Processes } from './processes'
import { Resources } from './resources'
import { Threads } from './threads-tab'

const SECTIONS: Readonly<Record<string, () => React.ReactNode>> = {
	overview: () => <Overview />,
	processes: () => <Processes />,
	resources: () => <Resources />,
	threads: () => <Threads />,
	benchmarks: () => <Benchmarks />,
}

export function Monitor() {
	const sections = useMemo(() => new Tabs<unknown, string>({ items: [{ value: 'overview', label: 'Desempenho' }, { value: 'processes', label: 'Janelas' }, { value: 'resources', label: 'Recursos' }, { value: 'threads', label: 'Threads' }, { value: 'benchmarks', label: 'Benchmarks da lib' }] }), [])
	return (
		<div style={{ padding: '0 var(--gap)' }}>
			<TabsView control={sections} label="Seções do monitor">
				{(key) => SECTIONS[key]()}
			</TabsView>
		</div>
	)
}
