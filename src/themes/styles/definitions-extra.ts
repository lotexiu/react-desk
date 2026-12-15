import { createDeskStyle } from '../style-factory'
import { OceanBackground } from '../backgrounds/ocean'
import { SpaceBackground } from '../backgrounds/space'
import { SakuraBackground } from '../backgrounds/sakura'
import { GlassBackground } from '../backgrounds/glass'
import { BlueprintBackground, ClayBackground, PixelBackground } from '../backgrounds/drawing-backgrounds'

export const OCEAN = createDeskStyle({
	id: 'ocean',
	label: 'Oceano',
	description: 'Ondas em camadas que balançam, bolhas subindo e janelas como vidro submerso.',
	inspiration: 'Frutiger Aero, aquários',
	seed: '#1fb5d6',
	neutralChroma: 0.05,
	tones: { background: [10, 92], surface: [18, 98], raised: [26, 100], outline: [40, 78], accent: [74, 44], onBackground: [96, 12], onSurface: [95, 12], muted: [74, 42] },
	decorate: ({ color }) => ({
		'window-bg': `linear-gradient(160deg, ${color('surface', 0.62)}, ${color('surface', 0.4)})`,
		'titlebar-bg': `linear-gradient(180deg, ${color('accent', 0.35)}, ${color('accent', 0.08)})`,
		'window-border': `1px solid ${color('onSurface', 0.3)}`,
		'window-shadow': '0 12px 40px rgba(0, 30, 60, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
		'window-shadow-active': '0 18px 60px rgba(0, 40, 80, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.4)',
		blur: '16px',
		'taskbar-bg': color('surface', 0.55),
		'card-bg': color('raised', 0.45),
		'control-bg': color('raised', 0.55),
		font: "'Segoe UI', 'Trebuchet MS', system-ui, sans-serif",
	}),
	Background: OceanBackground,
})

export const SPACE = createDeskStyle({
	id: 'space',
	label: 'Constelação',
	description: 'Céu estrelado girando devagar, estrelas cintilando e uma estrela cadente de tempos em tempos.',
	inspiration: 'Observatórios, jogos de exploração espacial',
	seed: '#8aa7ff',
	neutralChroma: 0.045,
	tones: { background: [4, 90], surface: [9, 98], raised: [15, 100], outline: [30, 78], accent: [74, 46], onBackground: [96, 12], onSurface: [94, 14], muted: [70, 42] },
	decorate: ({ color }) => ({
		'window-bg': color('surface', 0.86),
		'titlebar-bg': `linear-gradient(90deg, ${color('accent', 0.22)}, transparent)`,
		'window-border': `1px solid ${color('accent', 0.35)}`,
		'window-shadow': `0 0 0 1px ${color('accent', 0.1)}, 0 20px 60px rgba(0, 0, 0, 0.6)`,
		'window-shadow-active': `0 0 0 1px ${color('accent', 0.6)}, 0 0 40px ${color('accent', 0.25)}, 0 24px 70px rgba(0, 0, 0, 0.7)`,
		blur: '10px',
		'taskbar-bg': color('surface', 0.8),
		'card-bg': color('raised', 0.6),
		'control-bg': color('raised', 0.7),
		font: "'Exo 2', 'Segoe UI', system-ui, sans-serif",
	}),
	Background: SpaceBackground,
})

export const SAKURA = createDeskStyle({
	id: 'sakura',
	label: 'Sakura',
	description: 'Pétalas caindo ao vento sob um galho de cerejeira, com janelas arredondadas e suaves.',
	inspiration: 'Primavera japonesa, apps de bem-estar',
	seed: '#f06292',
	neutralChroma: 0.03,
	tones: { background: [12, 96], surface: [18, 100], raised: [24, 98], outline: [34, 88], accent: [76, 48], onBackground: [96, 14], onSurface: [95, 14], muted: [74, 42] },
	decorate: ({ color }) => ({
		'window-bg': color('surface', 0.9),
		'titlebar-bg': `linear-gradient(90deg, ${color('accent', 0.28)}, ${color('accent', 0.04)})`,
		'window-border': `1px solid ${color('accent', 0.35)}`,
		'window-shadow': `0 10px 30px ${color('accent', 0.15)}`,
		'window-shadow-active': `0 16px 48px ${color('accent', 0.32)}`,
		blur: '8px',
		'taskbar-bg': color('surface', 0.88),
		'card-bg': color('raised', 0.8),
		'control-bg': color('raised', 0.9),
		font: "'Zen Maru Gothic', 'Nunito', system-ui, sans-serif",
	}),
	Background: SakuraBackground,
})

export const CLAY = createDeskStyle({
	id: 'clay',
	label: 'Argila',
	description: 'Tudo em relevo suave, sem bordas: botões que afundam ao clicar e campos escavados.',
	inspiration: 'Neumorfismo, interfaces táteis',
	seed: '#6c8cff',
	neutralChroma: 0.02,
	tones: { background: [20, 92], surface: [20, 92], raised: [22, 94], outline: [26, 84], accent: [70, 52], onBackground: [92, 20], onSurface: [92, 18], muted: [66, 44] },
	decorate: ({ mode, color }) => {
		const light = mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.9)'
		const dark = mode === 'dark' ? 'rgba(0, 0, 0, 0.55)' : 'rgba(80, 90, 120, 0.28)'
		return {
			'window-bg': color('surface'),
			'titlebar-bg': 'transparent',
			'window-border': '0px solid transparent',
			'window-shadow': `10px 10px 24px ${dark}, -8px -8px 20px ${light}`,
			'window-shadow-active': `14px 14px 34px ${dark}, -10px -10px 26px ${light}`,
			blur: '0px',
			'taskbar-bg': color('surface'),
			'card-bg': color('surface'),
			'control-bg': color('surface'),
			font: "'Nunito', 'Quicksand', system-ui, sans-serif",
			'border-width': '0px',
			'neo-out': `5px 5px 12px ${dark}, -4px -4px 10px ${light}`,
			'neo-in': `inset 4px 4px 9px ${dark}, inset -3px -3px 8px ${light}`,
		}
	},
	Background: ClayBackground,
})

export const PIXEL = createDeskStyle({
	id: 'pixel',
	label: 'Pixel',
	description: 'Quatro tons de verde, cantos recortados em degraus e fundo xadrez que desliza em passos.',
	inspiration: 'Game Boy, jogos de 8 bits',
	seed: '#9bbc0f',
	neutralChroma: 0.09,
	tones: { background: [12, 80], surface: [22, 90], raised: [30, 95], outline: [60, 30], accent: [68, 36], onBackground: [86, 14], onSurface: [86, 12], muted: [64, 34] },
	decorate: ({ color }) => ({
		'window-bg': color('surface'),
		'titlebar-bg': color('accent'),
		'window-border': `4px solid ${color('outline')}`,
		'window-shadow': `4px 4px 0 ${color('outline', 0.6)}`,
		'window-shadow-active': `6px 6px 0 ${color('outline')}`,
		blur: '0px',
		'taskbar-bg': color('surface'),
		'card-bg': color('surface'),
		'control-bg': color('raised'),
		font: "'Press Start 2P', 'VT323', ui-monospace, monospace",
		'title-text': color('onAccent'),
		'border-width': '3px',
		'title-height': '32px',
	}),
	Background: PixelBackground,
})

export const BLUEPRINT = createDeskStyle({
	id: 'blueprint',
	label: 'Planta',
	description: 'Papel azul de projeto: o compasso desenha círculos e polígonos em traço branco, sem parar.',
	inspiration: 'Plantas técnicas, CAD',
	seed: '#3b82f6',
	neutralChroma: 0.11,
	tones: { background: [24, 92], surface: [28, 98], raised: [34, 100], outline: [70, 36], accent: [92, 28], onBackground: [96, 8], onSurface: [96, 8], muted: [82, 34] },
	decorate: ({ color }) => ({
		'window-bg': color('surface', 0.94),
		'titlebar-bg': 'transparent',
		'window-border': `1px dashed ${color('onSurface', 0.7)}`,
		'window-shadow': `0 0 0 4px ${color('background', 0.4)}`,
		'window-shadow-active': `0 0 0 4px ${color('onSurface', 0.2)}`,
		blur: '0px',
		'taskbar-bg': color('surface'),
		'card-bg': color('surface', 0.6),
		'control-bg': color('raised', 0.7),
		font: "'IBM Plex Mono', 'Courier New', ui-monospace, monospace",
	}),
	Background: BlueprintBackground,
})

export const GLASS = createDeskStyle({
	id: 'glass',
	label: 'Vidro líquido',
	description: 'Vidro com refração nas bordas e cantos arredondados, aberração cromática, brilho especular que segue o cursor e luzes ao fundo. A refração usa filtros SVG (Chromium) e pode ser desligada em Temas.',
	inspiration: 'Liquid Glass (Apple), visionOS',
	seed: '#0a84ff',
	neutralChroma: 0.012,
	tones: { background: [10, 90], surface: [22, 98], raised: [34, 100], outline: [60, 74], accent: [66, 50], onBackground: [98, 12], onSurface: [98, 12], muted: [80, 40] },
	decorate: ({ mode, color, roundness }) => {
		const edge = mode === 'dark' ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.7)'
		return {
			'window-bg': color('surface', mode === 'dark' ? 0.32 : 0.44),
			'titlebar-bg': 'rgba(255, 255, 255, 0.06)',
			'window-border': `1px solid ${edge}`,
			'window-shadow': `inset 0 1px 0 ${edge}, 0 16px 36px rgba(0, 0, 0, 0.28)`,
			'window-shadow-active': `inset 0 1px 0 ${edge}, inset 0 0 0 1px rgba(255, 255, 255, 0.08), 0 20px 44px rgba(0, 0, 0, 0.38)`,
			blur: '2px',
			'glass-radius': `${Math.round(28 * roundness)}px`,
			'taskbar-bg': color('surface', mode === 'dark' ? 0.32 : 0.5),
			'card-bg': 'rgba(255, 255, 255, 0.07)',
			'control-bg': 'rgba(255, 255, 255, 0.1)',
			font: "-apple-system, 'SF Pro Text', 'Inter', system-ui, sans-serif",
			'glass-edge': edge,
		}
	},
	Background: GlassBackground,
})

export const EXTRA_STYLES = [GLASS, OCEAN, SPACE, SAKURA, CLAY, PIXEL, BLUEPRINT]
