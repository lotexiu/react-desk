import { useEffect, useRef } from 'react'
import { ColorUtils, PALETTES_TYPES, PathBuilder, Random } from '@lotexiu/typescript'
import { useReactive } from '@lotexiu/react'
import { deskTheme } from '@lotexiu/atlas/themes/engine'

const VIEW = { width: 1600, height: 900 }
const PARALLAX_PIXELS = 14
const LAYERS = [
	{ seed: 'far', palette: PALETTES_TYPES.Light.BABY_BLUE, base: 520, height: 150, depth: 0.3, tone: { dark: 34, light: 78 } },
	{ seed: 'middle', palette: PALETTES_TYPES.Light.MINT, base: 640, height: 130, depth: 0.6, tone: { dark: 40, light: 72 } },
	{ seed: 'near', palette: PALETTES_TYPES.Light.LIME, base: 760, height: 100, depth: 1, tone: { dark: 34, light: 66 } },
] as const
const CLOUDS = [{ x: 230, y: 170, scale: 1 }, { x: 960, y: 110, scale: 1.3 }, { x: 1350, y: 250, scale: 0.8 }]

function hill(seed: string, base: number, height: number): string {
	const random = new Random(seed)
	const points = Array.from({ length: 9 }, (_unused, index) => ({ x: -100 + index * 225, y: base - random.uniform() * height }))
	return `${PathBuilder.curve(points)}L${VIEW.width + 100} ${VIEW.height + 100}L-100 ${VIEW.height + 100}Z`
}

export function CutoutBackground() {
	const mode = useReactive(deskTheme.mode)
	const rootReference = useRef<HTMLDivElement>(null)
	useEffect(() => {
		let frame = 0
		const follow = (event: PointerEvent) => {
			cancelAnimationFrame(frame)
			frame = requestAnimationFrame(() => {
				const root = rootReference.current
				if (root === null || document.documentElement.dataset.animated === 'false') return
				const offset = (event.clientX / window.innerWidth - 0.5) * -PARALLAX_PIXELS * 2
				for (const layer of root.querySelectorAll<SVGElement>('[data-depth]')) layer.style.transform = `translateX(${offset * Number(layer.dataset.depth)}px)`
			})
		}
		window.addEventListener('pointermove', follow, { passive: true })
		return () => {
			cancelAnimationFrame(frame)
			window.removeEventListener('pointermove', follow)
		}
	}, [])
	const paint = (tone: number, palette: (typeof LAYERS)[number]['palette']) => ColorUtils.toHex(palette.get(tone))
	const view = `0 0 ${VIEW.width} ${VIEW.height}`
	return (
		<div ref={rootReference} className="bg-cutout">
			<svg data-depth="0.15" viewBox={view} preserveAspectRatio="xMidYMid slice">
				<circle cx="1200" cy="220" r="86" fill={mode === 'dark' ? '#f4f1d0' : '#ffd43b'} stroke="#fffdf5" strokeWidth="10" />
				{CLOUDS.map((cloud) => (
					<path key={cloud.x} transform={`translate(${cloud.x} ${cloud.y}) scale(${cloud.scale})`} d="M0 40c-34 0-34-48 2-46 2-36 58-44 68-10 22-24 66-6 54 20 34-4 40 36 6 36z" fill="#fffdf5" opacity={mode === 'dark' ? 0.55 : 0.95} />
				))}
			</svg>
			{LAYERS.map((layer) => (
				<svg key={layer.seed} data-depth={layer.depth} viewBox={view} preserveAspectRatio="xMidYMid slice">
					<path d={hill(layer.seed, layer.base, layer.height)} fill={paint(layer.tone[mode], layer.palette)} stroke="#fffdf5" strokeWidth="12" strokeLinejoin="round" />
				</svg>
			))}
		</div>
	)
}
