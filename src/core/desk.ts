import { WindowManager } from '@lotexiu/typescript'
import type { TAppDefinition, TAppWindowData } from './types'
import { deskArea } from './viewport'

export const desk = new WindowManager<TAppWindowData>({ bounds: deskArea })

const CASCADE_ORIGIN = { x: 120, y: 24 }
const CASCADE_STEP = 32
const CASCADE_SLOTS = 6

export function openApp(app: TAppDefinition): void {
	if (desk.get(app.id) !== undefined) {
		desk.focus(app.id)
		return
	}
	const slot = desk.windows().length % CASCADE_SLOTS
	const area = deskArea()
	const rect = { x: area.x + CASCADE_ORIGIN.x + slot * CASCADE_STEP, y: area.y + CASCADE_ORIGIN.y + slot * CASCADE_STEP, ...app.size }
	desk.open(app.id, { rect, minimum: { width: 280, height: 160 }, data: { app } })
}
