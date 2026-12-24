import { useMemo } from 'react'
import { Camera, Lock, Settings, Sun, Sunrise } from 'lucide-react'
import { Popover, Slider } from '@lotexiu/typescript'
import { useTracked } from '@lotexiu/react'
import type { TPanelPosition } from '@lotexiu/atlas/core/panel'
import { openAppById } from '@lotexiu/atlas/shell/actions'
import { QUICK_TILES } from '@lotexiu/atlas/shell/quick-tiles'
import type { TQuickTile } from '@lotexiu/atlas/shell/quick-tiles'
import { lockScreen } from '@lotexiu/atlas/system/phase'
import { nightWarmth, SCREEN_LIMITS, screenBrightness } from '@lotexiu/atlas/system/screen'
import { takeScreenshot } from '@lotexiu/atlas/system/screenshot'
import { AppIcon } from '../ui/app-icon'
import { Avatar } from '../ui/avatar'
import { SliderView } from '../ui/controls'
import { PopoverView } from '../ui/overlay-controls'

const PLACEMENTS = { bottom: 'top-end', top: 'bottom-end', left: 'right-end', right: 'left-end' } as const

const percent = (value: number) => `${Math.round(value * 100)}%`

function Tile({ tile }: { tile: TQuickTile }) {
	const pressed = useTracked(() => tile.pressed(), [tile])
	return <button type="button" className="quick-tile" aria-pressed={pressed} onClick={tile.run}><AppIcon name={tile.icon} size={18} /> {tile.label}</button>
}

function QuickPanel({ close }: { close: () => void }) {
	const brightness = useMemo(() => new Slider({ min: SCREEN_LIMITS.BRIGHTNESS, max: 1, step: 0.05, value: screenBrightness, format: percent }), [])
	const warmth = useMemo(() => new Slider({ min: SCREEN_LIMITS.WARMTH, max: 1, step: 0.05, value: nightWarmth, format: percent }), [])
	const leaveTo = (run: () => void) => () => {
		close()
		run()
	}
	return (
		<div className="quick-settings">
			<div className="quick-tiles">
				{QUICK_TILES.map((tile) => <Tile key={tile.id} tile={tile} />)}
				<button type="button" className="quick-tile" onClick={leaveTo(() => void takeScreenshot())}><Camera size={18} aria-hidden /> Capturar a tela</button>
			</div>
			<div className="quick-slider" title="Brilho"><Sun size={18} aria-hidden /><SliderView control={brightness} label="Brilho da tela" /></div>
			<div className="quick-slider" title="Calor da luz noturna"><Sunrise size={18} aria-hidden /><SliderView control={warmth} label="Calor da luz noturna" /></div>
			<div className="row">
				<button type="button" className="btn grow" data-size="small" onClick={leaveTo(() => openAppById('configuracoes'))}><Settings size={14} aria-hidden /> Configurações</button>
				<button type="button" className="btn grow" data-size="small" onClick={leaveTo(lockScreen)}><Lock size={14} aria-hidden /> Bloquear</button>
			</div>
		</div>
	)
}

export function QuickSettings({ position }: { position: TPanelPosition }) {
	const control = useMemo(() => new Popover({ placement: PLACEMENTS[position], offset: 10 }), [position])
	return (
		<PopoverView control={control} triggerName="Ajustes rápidos" triggerClassName="btn quick-button" triggerLabel={<Avatar />}>
			<QuickPanel close={control.hide} />
		</PopoverView>
	)
}
