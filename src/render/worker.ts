import { startCanvasLoop } from './loop'
import type { TCanvasLoop } from './loop'
import { PROGRAMS } from './programs/registry'
import type { TWorkerRequest, TWorkerResponse } from './types'

let loop: TCanvasLoop | undefined

const respond = (response: TWorkerResponse) => postMessage(response)

addEventListener('message', (event: MessageEvent<TWorkerRequest>) => {
	const request = event.data
	switch (request.kind) {
		case 'start': {
			const program = PROGRAMS.get(request.program)
			if (program === undefined) {
				respond({ kind: 'failure', message: `Programa desconhecido: ${request.program}` })
				return
			}
			try {
				loop = startCanvasLoop({ canvas: request.canvas, program, size: request.size, animated: request.animated, reportCost: (milliseconds) => respond({ kind: 'cost', milliseconds }) })
			} catch (error) {
				respond({ kind: 'failure', message: error instanceof Error ? error.message : String(error) })
			}
			return
		}
		case 'resize':
			loop?.resize(request.size)
			return
		case 'pointer':
			loop?.pointer(request.point)
			return
		case 'press':
			loop?.press(request.point)
			return
		case 'color':
			loop?.color(request.value)
			return
		case 'animated':
			loop?.animated(request.value)
			return
		case 'stop':
			loop?.stop()
			loop = undefined
			return
	}
})
