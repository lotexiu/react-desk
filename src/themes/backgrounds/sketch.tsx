import { SketchUtils } from '@lotexiu/typescript'

const CREASES = `<svg xmlns='http://www.w3.org/2000/svg' width='1100' height='750'><filter id='paper' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='0.006 0.009' numOctaves='5' seed='11' stitchTiles='stitch'/><feDiffuseLighting lighting-color='white' surfaceScale='9' diffuseConstant='1.15'><feDistantLight azimuth='225' elevation='55'/></feDiffuseLighting></filter><rect width='100%' height='100%' filter='url(%23paper)'/></svg>`
const CREASES_ADDRESS = `url("data:image/svg+xml;utf8,${CREASES.replaceAll('<', '%3C').replaceAll('>', '%3E')}")`

const DOODLES = [
	{ seed: 'star', left: '8%', top: '14%', width: 120, height: 90, points: [[60, 8], [74, 80], [12, 34], [108, 34], [34, 82], [60, 8]] },
	{ seed: 'arrow', left: '78%', top: '12%', width: 150, height: 80, points: [[10, 60], [60, 22], [132, 34], [110, 14], [132, 34], [106, 52]] },
	{ seed: 'house', left: '72%', top: '66%', width: 130, height: 120, points: [[20, 110], [20, 55], [65, 12], [110, 55], [110, 110], [20, 110]] },
	{ seed: 'wave', left: '14%', top: '74%', width: 200, height: 60, points: [[6, 30], [40, 10], [72, 50], [108, 10], [140, 50], [174, 10], [194, 30]] },
] as const

function Doodle({ seed, left, top, width, height, points }: (typeof DOODLES)[number]) {
	const drawings = SketchUtils.variants(3, { seed }, (options) => points.slice(1).map(([x, y], index) => SketchUtils.line({ x: points[index][0], y: points[index][1] }, { x, y }, { ...options, segmentLength: 22, jitter: 1.5, seed: `${options.seed}:${index}` })).join(''))
	return (
		<div className="boil" style={{ position: 'absolute', left, top, width, height, opacity: 0.6 }}>
			{drawings.map((drawing) => (
				<svg key={drawing} width={width} height={height}>
					<path d={drawing} fill="none" stroke="var(--text-on-background)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
				</svg>
			))}
		</div>
	)
}

export function SketchBackground() {
	return (
		<div className="bg-sketch">
			<div className="bg-sketch-creases" style={{ backgroundImage: CREASES_ADDRESS }} />
			<div className="bg-sketch-lines" />
			{DOODLES.map((doodle) => <Doodle key={doodle.seed} {...doodle} />)}
		</div>
	)
}
