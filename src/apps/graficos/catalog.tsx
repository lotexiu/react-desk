import type { ReactNode } from 'react'
import { Activity, BarChart3, Gauge, Grid3x3, PieChart as PieIcon, Radar, ScatterChart as ScatterIcon, TrendingUp } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { BarChart } from '../../ui/charts/bar-chart'
import { GaugeChart } from '../../ui/charts/gauge-chart'
import { HeatmapChart } from '../../ui/charts/heatmap-chart'
import { PieChart } from '../../ui/charts/pie-chart'
import { RadarChart } from '../../ui/charts/radar-chart'
import { RealtimeChart } from '../../ui/charts/realtime-chart'
import { ScatterChart } from '../../ui/charts/scatter-chart'
import { SeriesChart } from '../../ui/charts/series-chart'
import { activityGrid, categoryTotals, monthlySeries, radarSeries, scatterPoints } from '@lotexiu/atlas/ui/charts/datasets'

export type TChartContext = { readonly seed: number; readonly animated: boolean; readonly variant: string; readonly running: boolean }

export type TChartEntry = {
	readonly id: string
	readonly title: string
	readonly summary: string
	readonly icon: LucideIcon
	readonly variants: Readonly<Record<string, string>>
	readonly libraries: readonly string[]
	readonly code: string
	readonly render: (context: TChartContext) => ReactNode
}

export const CHARTS: readonly TChartEntry[] = [
	{
		id: 'linha',
		title: 'Linhas e áreas',
		summary: 'Três séries mensais, legenda que liga e desliga, cursor com tooltip e empilhamento.',
		icon: TrendingUp,
		variants: { line: 'Linha', area: 'Área', stacked: 'Empilhado' },
		libraries: ['LinearScale', 'ScaleUtils', 'PathBuilder.curve', 'Tween'],
		code: `const x = new LinearScale([0, 11], [margem, largura - margem])\nconst y = new LinearScale(ScaleUtils.nice(0, maximo, 5), [base, topo])\nconst caminho = PathBuilder.curve(pontos)`,
		render: ({ seed, animated, variant }) => <SeriesChart series={monthlySeries(seed)} mode={variant as 'line' | 'area' | 'stacked'} smooth animated={animated} />,
	},
	{
		id: 'barras',
		title: 'Barras',
		summary: 'Barras com cantos arredondados que crescem com Tween.',
		icon: BarChart3,
		variants: { vertical: 'Vertical', horizontal: 'Horizontal' },
		libraries: ['LinearScale', 'PathBuilder.roundedRect', 'Tween', 'EasingUtils'],
		code: `const progresso = new Tween(0, { duration: 900, easing: EasingUtils.easeOut })\nprogresso.to(1)\nPathBuilder.roundedRect(x, y, largura, altura * progresso.value(), 6)`,
		render: ({ seed, animated, variant }) => <BarChart slices={categoryTotals(seed)} horizontal={variant === 'horizontal'} animated={animated} />,
	},
	{
		id: 'pizza',
		title: 'Pizza e rosca',
		summary: 'Fatias a partir de ângulos; clique para destacar uma fatia.',
		icon: PieIcon,
		variants: { pie: 'Pizza', donut: 'Rosca' },
		libraries: ['PathBuilder.slice', 'PathBuilder.arc', 'PathBuilder.polar'],
		code: `PathBuilder.slice(centro, raio, anguloInicial, anguloFinal)`,
		render: ({ seed, animated, variant }) => <PieChart slices={categoryTotals(seed)} donut={variant === 'donut'} animated={animated} />,
	},
	{
		id: 'medidor',
		title: 'Medidor',
		summary: 'O ponteiro segue o valor com uma mola: sobe, passa um pouco e assenta.',
		icon: Gauge,
		variants: { cpu: 'Processador', memory: 'Memória', disk: 'Disco' },
		libraries: ['Spring', 'PathBuilder.arc'],
		code: `const mola = new Spring(0, { stiffness: 90, damping: 9 })\nmola.set(valor)`,
		render: ({ seed, variant }) => <GaugeChart value={(seed * 37 + (variant === 'cpu' ? 11 : variant === 'memory' ? 47 : 83)) % 100} label={variant === 'cpu' ? 'Processador' : variant === 'memory' ? 'Memória' : 'Disco'} />,
	},
	{
		id: 'radar',
		title: 'Radar',
		summary: 'Comparação de critérios em eixos radiais.',
		icon: Radar,
		variants: { default: 'Padrão' },
		libraries: ['PathBuilder.polar', 'PathBuilder.polygon', 'Tween'],
		code: `const ponto = PathBuilder.polar(centro, raio * valor / 100, (360 / eixos) * indice)\nPathBuilder.polygon(pontos)`,
		render: ({ seed, animated }) => <RadarChart series={radarSeries(seed)} animated={animated} />,
	},
	{
		id: 'dispersao',
		title: 'Dispersão',
		summary: 'Pontos com distribuição normal, tamanhos variados e destaque ao passar o mouse.',
		icon: ScatterIcon,
		variants: { default: 'Padrão' },
		libraries: ['Random.normal', 'LinearScale', 'ScaleUtils.nice'],
		code: `const aleatorio = new Random(semente)\nconst x = aleatorio.normal(50, 18)`,
		render: ({ seed, animated }) => <ScatterChart points={scatterPoints(seed)} animated={animated} />,
	},
	{
		id: 'calor',
		title: 'Mapa de calor',
		summary: 'Atividade por dia e hora gerada com ruído fractal.',
		icon: Grid3x3,
		variants: { default: 'Padrão' },
		libraries: ['ValueNoise.fractal', 'PathBuilder.roundedRect'],
		code: `const ruido = new ValueNoise(semente)\nruido.fractal(hora * 0.22, dia * 0.9, { octaves: 3 })`,
		render: ({ seed, animated }) => <HeatmapChart grid={activityGrid(seed)} animated={animated} />,
	},
	{
		id: 'tempo-real',
		title: 'Tempo real',
		summary: 'Anel de amostras com estatísticas calculadas pela própria série.',
		icon: Activity,
		variants: { default: 'Padrão' },
		libraries: ['Series', 'SeriesUtils.percentile', 'ValueNoise'],
		code: `const serie = new Series(90)\nserie.push(amostra)\nserie.summary()`,
		render: ({ running }) => <RealtimeChart running={running} />,
	},
]
