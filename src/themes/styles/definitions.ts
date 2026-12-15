import { createDeskStyle } from '../style-factory'
import { EXTRA_STYLES } from './definitions-extra'
import { AuroraBackground } from '../backgrounds/aurora'
import { TerminalBackground } from '../backgrounds/terminal'
import { BrutalBackground, NeonBackground, PaperBackground, RetroBackground } from '../backgrounds/css-backgrounds'

export const AURORA = createDeskStyle({
	id: 'aurora',
	label: 'Aurora',
	description: 'Vidro fosco sobre luzes que se movem devagar. Janelas translúcidas com desfoque.',
	inspiration: 'Liquid glass, Windows Acrylic',
	seed: '#7c5cff',
	neutralChroma: 0.03,
	tones: { background: [8, 94], surface: [16, 99], raised: [24, 100], outline: [34, 80], accent: [72, 46], onBackground: [96, 12], onSurface: [94, 14], muted: [70, 40] },
	decorate: ({ color }) => ({
		'window-bg': color('surface', 0.5),
		'titlebar-bg': color('raised', 0.35),
		'window-border': `1px solid ${color('onSurface', 0.16)}`,
		'window-shadow': '0 24px 70px rgba(4, 6, 30, 0.45)',
		'window-shadow-active': '0 30px 90px rgba(4, 6, 30, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.1)',
		blur: '26px',
		'taskbar-bg': color('surface', 0.45),
		'card-bg': color('raised', 0.4),
		'control-bg': color('raised', 0.5),
		font: "'Inter', system-ui, sans-serif",
	}),
	Background: AuroraBackground,
})

export const TERMINAL = createDeskStyle({
	id: 'terminal',
	label: 'Terminal',
	description: 'Fósforo verde, linhas de varredura e chuva de caracteres. Tudo em fonte monoespaçada.',
	inspiration: 'CRT, Matrix, BBS',
	seed: '#27d65a',
	neutralChroma: 0.04,
	tones: { background: [4, 92], surface: [8, 97], raised: [13, 100], outline: [28, 70], accent: [78, 34], onBackground: [86, 14], onSurface: [86, 14], muted: [62, 38] },
	decorate: ({ color }) => ({
		'window-bg': color('surface', 0.92),
		'titlebar-bg': color('raised'),
		'window-border': `1px solid ${color('accent', 0.7)}`,
		'window-shadow': `0 0 0 1px ${color('accent', 0.2)}, 0 0 24px ${color('accent', 0.18)}`,
		'window-shadow-active': `0 0 0 1px ${color('accent', 0.7)}, 0 0 38px ${color('accent', 0.35)}`,
		blur: '0px',
		'taskbar-bg': color('surface'),
		'card-bg': color('surface', 0.9),
		'control-bg': color('raised'),
		font: "'JetBrains Mono', 'Fira Code', ui-monospace, monospace",
		'title-height': '32px',
	}),
	Background: TerminalBackground,
})

export const PAPER = createDeskStyle({
	id: 'paper',
	label: 'Papel',
	description: 'Claro, calmo e sem ruído. Sombras suaves e pontilhado discreto, como um caderno.',
	inspiration: 'Notion, Things, cadernos pontilhados',
	seed: '#d9822b',
	neutralChroma: 0.012,
	tones: { background: [14, 95], surface: [18, 100], raised: [22, 98], outline: [30, 86], accent: [72, 50], onBackground: [94, 16], onSurface: [94, 14], muted: [66, 44] },
	decorate: ({ color }) => ({
		'window-bg': color('surface'),
		'titlebar-bg': color('surface'),
		'window-border': `1px solid ${color('outline', 0.9)}`,
		'window-shadow': '0 1px 2px rgba(0, 0, 0, 0.08), 0 6px 18px rgba(0, 0, 0, 0.08)',
		'window-shadow-active': '0 2px 4px rgba(0, 0, 0, 0.1), 0 14px 36px rgba(0, 0, 0, 0.16)',
		blur: '0px',
		'taskbar-bg': color('surface', 0.94),
		'card-bg': color('surface'),
		'control-bg': color('raised'),
		font: "'Georgia', 'Iowan Old Style', serif",
	}),
	Background: PaperBackground,
})

export const NEON = createDeskStyle({
	id: 'neon',
	label: 'Neon',
	description: 'Noite de cidade futurista: contornos que brilham e uma grade em perspectiva.',
	inspiration: 'Synthwave, Cyberpunk',
	seed: '#ff2bd6',
	neutralChroma: 0.05,
	tones: { background: [6, 92], surface: [11, 98], raised: [16, 100], outline: [30, 76], accent: [70, 48], onBackground: [96, 12], onSurface: [94, 12], muted: [72, 40] },
	decorate: ({ color }) => ({
		'window-bg': color('surface', 0.82),
		'titlebar-bg': `linear-gradient(90deg, ${color('accent', 0.35)}, ${color('accent', 0.05)})`,
		'window-border': `1px solid ${color('accent')}`,
		'window-shadow': `0 0 18px ${color('accent', 0.35)}, inset 0 0 18px ${color('accent', 0.08)}`,
		'window-shadow-active': `0 0 34px ${color('accent', 0.75)}, inset 0 0 22px ${color('accent', 0.14)}`,
		blur: '6px',
		'taskbar-bg': color('surface', 0.8),
		'card-bg': color('surface', 0.7),
		'control-bg': color('raised', 0.8),
		font: "'Rajdhani', 'Orbitron', system-ui, sans-serif",
		glow: `0 0 14px ${color('accent', 0.7)}`,
	}),
	Background: NeonBackground,
})

export const BRUTAL = createDeskStyle({
	id: 'brutal',
	label: 'Brutalista',
	description: 'Bordas grossas, sombras duras e cores chapadas. Sem sutileza, de propósito.',
	inspiration: 'Neo-brutalismo, Gumroad',
	seed: '#ff5a36',
	neutralChroma: 0.01,
	tones: { background: [20, 88], surface: [14, 100], raised: [26, 94], outline: [96, 8], accent: [66, 62], onBackground: [98, 8], onSurface: [98, 8], muted: [78, 34] },
	decorate: ({ color }) => ({
		'window-bg': color('surface'),
		'titlebar-bg': color('accent'),
		'window-border': `3px solid ${color('outline')}`,
		'window-shadow': `6px 6px 0 ${color('outline')}`,
		'window-shadow-active': `10px 10px 0 ${color('outline')}`,
		blur: '0px',
		'taskbar-bg': color('surface'),
		'card-bg': color('surface'),
		'control-bg': color('raised'),
		font: "'Space Grotesk', 'Archivo', system-ui, sans-serif",
		'title-text': color('onAccent'),
		'border-width': '3px',
	}),
	Background: BrutalBackground,
})

export const RETRO = createDeskStyle({
	id: 'retro',
	label: 'Retrô 95',
	description: 'Janelas com relevo, barra de título em degradê e área de trabalho verde-água.',
	inspiration: 'Windows 95, Mac OS clássico',
	seed: '#1a6f78',
	neutralChroma: 0.004,
	tones: { background: [34, 52], surface: [72, 82], raised: [80, 88], outline: [30, 36], accent: [38, 34], onBackground: [98, 98], onSurface: [10, 10], muted: [30, 34] },
	decorate: ({ color }) => ({
		'window-bg': color('surface'),
		'titlebar-bg': `linear-gradient(90deg, ${color('accent')}, ${color('accent', 0.6)})`,
		'window-border': `2px solid ${color('outline')}`,
		'window-shadow': '2px 2px 0 rgba(0, 0, 0, 0.5)',
		'window-shadow-active': '3px 3px 0 rgba(0, 0, 0, 0.6)',
		blur: '0px',
		'taskbar-bg': color('surface'),
		'card-bg': color('surface'),
		'control-bg': color('raised'),
		font: "'Tahoma', 'MS Sans Serif', 'Segoe UI', sans-serif",
		'title-text': '#ffffff',
		'title-height': '26px',
	}),
	Background: RetroBackground,
})

export const DESK_STYLES = [AURORA, TERMINAL, PAPER, NEON, BRUTAL, RETRO, ...EXTRA_STYLES]
