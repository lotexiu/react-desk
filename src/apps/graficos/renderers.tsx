import type { ReactNode } from 'react'
import { BarChart } from '../../ui/charts/bar-chart'
import { GaugeChart } from '../../ui/charts/gauge-chart'
import { HeatmapChart } from '../../ui/charts/heatmap-chart'
import { PieChart } from '../../ui/charts/pie-chart'
import { RadarChart } from '../../ui/charts/radar-chart'
import { RealtimeChart } from '../../ui/charts/realtime-chart'
import { ScatterChart } from '../../ui/charts/scatter-chart'
import { SeriesChart } from '../../ui/charts/series-chart'
import { activityGrid, categoryTotals, monthlySeries, radarSeries, scatterPoints } from '@lotexiu/atlas/ui/charts/datasets'

type TChartContext = { readonly seed: number; readonly animated: boolean; readonly variant: string; readonly running: boolean }

export const CHART_RENDERERS: Readonly<Record<string, (context: TChartContext) => ReactNode>> = {
	linha: ({ seed, animated, variant }) => <SeriesChart series={monthlySeries(seed)} mode={variant as 'line' | 'area' | 'stacked'} smooth animated={animated} />,
	barras: ({ seed, animated, variant }) => <BarChart slices={categoryTotals(seed)} horizontal={variant === 'horizontal'} animated={animated} />,
	pizza: ({ seed, animated, variant }) => <PieChart slices={categoryTotals(seed)} donut={variant === 'donut'} animated={animated} />,
	medidor: ({ seed, variant }) => <GaugeChart value={(seed * 37 + (variant === 'cpu' ? 11 : variant === 'memory' ? 47 : 83)) % 100} label={variant === 'cpu' ? 'Processador' : variant === 'memory' ? 'Memória' : 'Disco'} />,
	radar: ({ seed, animated }) => <RadarChart series={radarSeries(seed)} animated={animated} />,
	dispersao: ({ seed, animated }) => <ScatterChart points={scatterPoints(seed)} animated={animated} />,
	calor: ({ seed, animated }) => <HeatmapChart grid={activityGrid(seed)} animated={animated} />,
	'tempo-real': ({ running }) => <RealtimeChart running={running} />,
}
