import { Fragment, useMemo } from 'react'
import type { CSSProperties } from 'react'
import { useReactive } from '@lotexiu/react'
import { deskTheme } from '../engine'
import { createRimTiles } from './rim-tiles'
import type { TRimTiles } from './rim-tiles'

const THICKNESS_LIMIT = 28
const MINIMUM_SIDES = 4
const RED_SCALE = 1.3
const BLUE_SCALE = 0.7
const CHANNELS = [
	{ name: 'red', scale: RED_SCALE, values: '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0' },
	{ name: 'green', scale: 1, values: '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0' },
	{ name: 'blue', scale: BLUE_SCALE, values: '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0' },
] as const

export const glassRefracts = typeof navigator !== 'undefined' && navigator.userAgent.includes('Chrome')

type TPiece = {
	readonly key: keyof Pick<TRimTiles, 'top' | 'bottom' | 'left' | 'right' | 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight'>
	readonly x: number
	readonly y: number
	readonly width: number
	readonly height: number
	readonly radius: string
}

function piecesOf(tiles: TRimTiles, width: number, height: number): readonly TPiece[] {
	const { corner, thickness } = tiles
	const stripWidth = width - corner * 2
	const stripHeight = height - corner * 2
	const round = (topLeft: number, topRight: number, bottomRight: number, bottomLeft: number) => `${topLeft}px ${topRight}px ${bottomRight}px ${bottomLeft}px`
	return [
		{ key: 'top', x: corner, y: 0, width: stripWidth, height: thickness, radius: '0' },
		{ key: 'bottom', x: corner, y: height - thickness, width: stripWidth, height: thickness, radius: '0' },
		{ key: 'left', x: 0, y: corner, width: thickness, height: stripHeight, radius: '0' },
		{ key: 'right', x: width - thickness, y: corner, width: thickness, height: stripHeight, radius: '0' },
		{ key: 'topLeft', x: 0, y: 0, width: corner, height: corner, radius: round(corner, 0, 0, 0) },
		{ key: 'topRight', x: width - corner, y: 0, width: corner, height: corner, radius: round(0, corner, 0, 0) },
		{ key: 'bottomLeft', x: 0, y: height - corner, width: corner, height: corner, radius: round(0, 0, 0, corner) },
		{ key: 'bottomRight', x: width - corner, y: height - corner, width: corner, height: corner, radius: round(0, 0, corner, 0) },
	]
}

const filterIdOf = (windowId: string, piece: TPiece) => `glass-${windowId}-${piece.key}`

function RimFilters({ windowId, tiles, pieces }: { windowId: string; tiles: TRimTiles; pieces: readonly TPiece[] }) {
	return (
		<svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
			{pieces.map((piece) => (
				<filter key={piece.key} id={filterIdOf(windowId, piece)} filterUnits="userSpaceOnUse" x="0" y="0" width={piece.width} height={piece.height} colorInterpolationFilters="sRGB">
					<feImage href={tiles[piece.key]} x={0} y={0} width={piece.width} height={piece.height} preserveAspectRatio="none" result="map" />
					{CHANNELS.map((channel) => (
						<Fragment key={channel.name}>
							<feDisplacementMap in="SourceGraphic" in2="map" scale={tiles.scale * channel.scale} xChannelSelector="R" yChannelSelector="G" result={`${channel.name}-shifted`} />
							<feColorMatrix in={`${channel.name}-shifted`} type="matrix" values={channel.values} result={channel.name} />
						</Fragment>
					))}
					<feBlend in="red" in2="green" mode="screen" result="red-green" />
					<feBlend in="red-green" in2="blue" mode="screen" />
				</filter>
			))}
		</svg>
	)
}

export function GlassRim({ windowId, x, y, width, height, layer }: { windowId: string; x: number; y: number; width: number; height: number; layer: number }) {
	const tokens = useReactive(deskTheme.tokens)
	const radius = Number.parseFloat(String(tokens['glass-radius'] ?? '0'))
	const tiles = useMemo(() => (radius >= MINIMUM_SIDES ? createRimTiles(radius, THICKNESS_LIMIT) : undefined), [radius])
	const pieces = useMemo(() => (tiles === undefined ? [] : piecesOf(tiles, width, height)), [tiles, width, height])
	if (tiles === undefined || width < tiles.corner * MINIMUM_SIDES || height < tiles.corner * MINIMUM_SIDES) return null
	return (
		<>
			<RimFilters windowId={windowId} tiles={tiles} pieces={pieces} />
			{pieces.map((piece) => (
				<i
					key={piece.key}
					className="glass-rim"
					aria-hidden
					style={{ translate: `${x + piece.x}px ${y + piece.y}px`, width: piece.width, height: piece.height, borderRadius: piece.radius, zIndex: layer + 1, backdropFilter: `url(#${filterIdOf(windowId, piece)})` } as CSSProperties}
				/>
			))}
		</>
	)
}
