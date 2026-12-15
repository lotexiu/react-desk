export const TASKBAR_HEIGHT = 52

export const STORAGE_KEYS = {
	STYLE: 'atlas.style',
	MODE: 'atlas.mode',
	SEED: 'atlas.seed',
	ADJUSTMENTS: 'atlas.adjustments',
	EFFECT: 'atlas.effect',
	METRICS_REFRESH: 'atlas.metrics-refresh',
} as const

export const FRAME_SAMPLES_KEPT = 180

export const LIVE_BLUR_WINDOWS = 3

export const METRICS_REFRESH_CHOICES = [
	{ value: '0', label: 'A cada quadro', milliseconds: 0 },
	{ value: '100', label: '100 ms (10 por segundo)', milliseconds: 100 },
	{ value: '250', label: '250 ms (4 por segundo)', milliseconds: 250 },
	{ value: '500', label: '500 ms (2 por segundo)', milliseconds: 500 },
	{ value: '1000', label: '1 s', milliseconds: 1000 },
] as const

export const DEFAULT_METRICS_REFRESH = '100'
