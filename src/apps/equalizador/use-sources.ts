import { useEffect, useMemo, useRef, useState } from 'react'
import { Select, signal, writable } from '@lotexiu/typescript'
import type { Signal } from '@lotexiu/typescript'
import { FileUtils } from '@lotexiu/dom'
import { useReactive, useSubscribe } from '@lotexiu/react'
import { canChooseOutput } from '@lotexiu/atlas/apps/equalizador/engine'
import type { EqualizerEngine } from '@lotexiu/atlas/apps/equalizador/engine'
import { switchProfile } from '@lotexiu/atlas/apps/equalizador/state'

export type TSource = 'demo' | 'file' | 'microphone' | 'tab'

type TDevice = { readonly value: string; readonly label: string }

const RAW_AUDIO = { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
const SILENCED_TAB_AUDIO = { ...RAW_AUDIO, suppressLocalAudioPlayback: true }
const SMALL_VIDEO = { frameRate: { max: 1 }, width: { max: 320 } }
const ALIAS_OUTPUTS = ['default', 'communications']
const SYSTEM_OUTPUT: TDevice = { value: 'system', label: 'Saída padrão do sistema' }

const SOURCE_MESSAGES: Readonly<Record<TSource, string>> = {
	demo: 'Tocando um loop sintetizado no navegador.',
	file: 'Tocando o arquivo escolhido em repetição. Nada é enviado para fora do navegador.',
	microphone: 'Ouvindo o microfone, com configuração separada da música. O retorno fica mudo; ligue só com fone.',
	tab: 'Captando outra aba, com o som original dela silenciado enquanto a captura durar. Se ouvir dobrado, o seu navegador não permite silenciar: abaixe o volume da aba original.',
}

const devicesOf = async (kind: MediaDeviceKind, fallback: string): Promise<TDevice[]> =>
	(await navigator.mediaDevices.enumerateDevices())
		.filter((device) => device.kind === kind && device.deviceId !== '' && !(kind === 'audiooutput' && ALIAS_OUTPUTS.includes(device.deviceId)))
		.map((device, index) => ({ value: device.deviceId, label: device.label === '' ? `${fallback} ${index + 1}` : device.label }))

const listOutputsInto = async (outputs: Signal<readonly TDevice[]>) => {
	outputs.set([SYSTEM_OUTPUT, ...(await devicesOf('audiooutput', 'Saída'))])
}

export function useSources(engine: EqualizerEngine, report: (message: string) => void) {
	const [source, setSource] = useState<TSource | null>(null)
	const model = useMemo(() => {
		const microphones = signal<readonly TDevice[]>([])
		const outputs = signal<readonly TDevice[]>([SYSTEM_OUTPUT])
		const chosenMicrophone = signal<string | undefined>(undefined)
		const requestedMicrophone = signal<string | undefined>(undefined)
		const chosenOutput = signal<string | undefined>(SYSTEM_OUTPUT.value)
		const monitor = signal(false)
		return { microphones, outputs, chosenMicrophone, requestedMicrophone, chosenOutput, monitor }
	}, [])
	const monitor = useReactive(model.monitor)
	const attemptReference = useRef(0)

	const stop = () => {
		attemptReference.current++
		engine.stop()
		setSource(null)
		report('Captura encerrada.')
	}

	const start = async (next: TSource, begin: () => Promise<boolean>) => {
		const attempt = ++attemptReference.current
		setSource(null)
		try {
			const started = await begin()
			if (!started || attempt !== attemptReference.current) return
			switchProfile(next === 'microphone' ? 'input' : 'output')
			setSource(next)
			report(SOURCE_MESSAGES[next])
		} catch (error) {
			if (attempt !== attemptReference.current) return
			engine.stop()
			report(error instanceof Error ? error.message : 'Não foi possível abrir essa fonte de áudio.')
		}
	}

	const playDemo = () => start('demo', () => engine.playDemo())

	const playFile = async () => {
		const file = await FileUtils.choose({ accept: 'audio/*' })
		if (file !== undefined) await start('file', () => engine.playFile(file))
	}

	const captureTab = () =>
		start('tab', async () => {
			const capture = async () => {
				const stream = await navigator.mediaDevices.getDisplayMedia({ video: SMALL_VIDEO, audio: SILENCED_TAB_AUDIO })
				if (stream.getAudioTracks().length > 0) return stream
				stream.getTracks().forEach((track) => track.stop())
				throw new Error('A captura veio sem áudio. Escolha uma aba e marque a opção de compartilhar o áudio.')
			}
			return (await engine.listen(capture, true, stop)) !== undefined
		})

	const listOutputs = () => listOutputsInto(model.outputs)

	const listen = (deviceId?: string) =>
		start('microphone', async () => {
			model.monitor.set(false)
			const stream = await engine.listen(() => navigator.mediaDevices.getUserMedia({ audio: deviceId === undefined ? RAW_AUDIO : { ...RAW_AUDIO, deviceId: { exact: deviceId } } }), false, stop)
			if (stream === undefined) return false
			model.microphones.set(await devicesOf('audioinput', 'Microfone'))
			model.chosenMicrophone.set(stream.getAudioTracks()[0].getSettings().deviceId)
			await listOutputs()
			return true
		})

	const microphoneSelect = useMemo(
		() =>
			new Select<unknown, string>({
				items: model.microphones,
				value: writable<string | undefined>(
					() => model.chosenMicrophone(),
					(deviceId) => {
						if (deviceId !== model.chosenMicrophone()) model.requestedMicrophone.set(deviceId)
					},
				),
			}),
		[model],
	)

	useSubscribe(model.requestedMicrophone, (deviceId) => {
		if (deviceId === undefined) return
		model.requestedMicrophone.set(undefined)
		void listen(deviceId)
	})

	const outputSelect = useMemo(
		() =>
			new Select<unknown, string>({
				items: model.outputs,
				value: writable<string | undefined>(
					() => model.chosenOutput(),
					(deviceId) => {
						if (deviceId === undefined) return
						model.chosenOutput.set(deviceId)
						engine.setOutputDevice(deviceId === SYSTEM_OUTPUT.value ? '' : deviceId).catch(() => report('Não consegui usar essa saída.'))
					},
				),
			}),
		[engine, model, report],
	)

	const revealOutputs = async () => {
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
			stream.getTracks().forEach((track) => track.stop())
			await listOutputs()
			report('Agora escolha a saída na lista.')
		} catch {
			report('Sem a permissão de áudio o navegador não mostra as saídas.')
		}
	}

	useEffect(() => {
		if (canChooseOutput) void listOutputsInto(model.outputs)
	}, [model])

	useEffect(() => {
		if (source === 'microphone') engine.setAudible(monitor)
	}, [engine, source, monitor])

	return { source, stop, playDemo, playFile, captureTab, listen: () => listen(), monitor: model.monitor, microphoneSelect, outputSelect, revealOutputs, canChooseOutput }
}
