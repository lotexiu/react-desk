import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight, Bell, ChevronUp, LayoutGrid, LogIn, Moon, Power, RotateCw } from 'lucide-react'
import { useFocusTrap, useReactive } from '@lotexiu/react'
import { now } from '@lotexiu/atlas/core/clock'
import { unreadNotifications } from '@lotexiu/atlas/core/notifications'
import { account, hasPassword } from '@lotexiu/atlas/system/account'
import { hintIsVisible, loginBusy, loginProblem, loginStage, loginText, openLoginForm, openRecovery, submitLogin, submitRecovery } from '@lotexiu/atlas/system/login'
import { systemPhase } from '@lotexiu/atlas/system/phase'
import { powerMessage, restart, shutDown, suspend, wake } from '@lotexiu/atlas/system/power'
import { AccountName, Avatar } from '../ui/avatar'
import { PasswordField } from '../ui/password-field'

const timeFormat = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })
const dateFormat = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })

function ClockFace() {
	const time = useReactive(now)
	return <div className="login-clock"><strong>{timeFormat.format(time)}</strong><span>{dateFormat.format(time)}</span></div>
}

function Notices() {
	const unread = useReactive(unreadNotifications)
	if (unread === 0) return null
	return <span className="login-notices"><Bell size={15} aria-hidden /> {unread === 1 ? '1 notificação nova' : `${unread} notificações novas`}</span>
}

function SignInForm() {
	const text = useReactive(loginText)
	const problem = useReactive(loginProblem)
	const busy = useReactive(loginBusy)
	const secured = useReactive(hasPassword)
	const showHint = useReactive(hintIsVisible)
	const { hint } = useReactive(account)
	const submit = (event: FormEvent) => {
		event.preventDefault()
		void submitLogin()
	}
	if (!secured) return <form className="login-form" onSubmit={submit}><button type="submit" className="btn" data-kind="primary" autoFocus><LogIn size={16} aria-hidden /> Entrar</button></form>
	return (
		<form className="login-form" data-problem={problem === undefined ? undefined : ''} onSubmit={submit}>
			<PasswordField label="Senha" autoComplete="current-password" autoFocus value={text} onChange={(typed) => { loginText.set(typed); loginProblem.set(undefined) }}>
				<button type="submit" className="window-button" aria-label="Entrar" disabled={busy}><ArrowRight size={16} aria-hidden /></button>
			</PasswordField>
			<p className="login-problem" role="alert">{problem}{showHint && ` Dica: ${hint}`}</p>
			<button type="button" className="login-link" onClick={openRecovery}>Esqueci a senha</button>
		</form>
	)
}

function RecoveryForm() {
	const text = useReactive(loginText)
	const problem = useReactive(loginProblem)
	const busy = useReactive(loginBusy)
	const { hint: savedHint } = useReactive(account)
	const [hint, setHint] = useState('')
	return (
		<form className="login-form" onSubmit={(event) => { event.preventDefault(); void submitRecovery(hint) }}>
			{savedHint !== '' && <p className="login-note">Sua dica: <strong>{savedHint}</strong></p>}
			<p className="login-note">Esta conta só existe neste navegador, então você mesmo troca a senha. Seus arquivos continuam aqui. Deixe em branco para entrar sem senha.</p>
			<PasswordField label="Senha nova" autoComplete="new-password" autoFocus value={text} onChange={(typed) => loginText.set(typed)} />
			{text !== '' && <input className="field" aria-label="Dica" placeholder="Dica para lembrar (opcional)" value={hint} onChange={(event) => setHint(event.target.value)} />}
			<p className="login-problem" role="alert">{problem}</p>
			<button type="submit" className="btn" data-kind="primary" disabled={busy}>{text === '' ? 'Entrar sem senha' : 'Trocar a senha e entrar'}</button>
			<button type="button" className="login-link" onClick={openLoginForm}>Voltar</button>
		</form>
	)
}

function LoginScreen() {
	const stage = useReactive(loginStage)
	const panelReference = useRef<HTMLDivElement>(null)
	useFocusTrap(panelReference, true)
	return (
		<div ref={panelReference} className="login-screen" data-stage={stage} role="dialog" aria-modal="true" aria-label="Tela de entrada" tabIndex={-1} onClick={stage === 'cover' ? openLoginForm : undefined}>
			<div className="login-center">
				<ClockFace />
				{stage === 'cover' && <Notices />}
				{stage !== 'cover' && (
					<div className="login-person">
						<Avatar />
						<strong><AccountName /></strong>
						{stage === 'form' ? <SignInForm /> : <RecoveryForm />}
					</div>
				)}
			</div>
			{stage === 'cover' && <div className="login-invite"><ChevronUp size={20} aria-hidden /> Clique ou aperte uma tecla para entrar</div>}
			<div className="login-actions">
				<button type="button" className="btn" data-icon aria-label="Suspender" title="Suspender" onClick={suspend}><Moon size={16} aria-hidden /></button>
				<button type="button" className="btn" data-icon aria-label="Reiniciar" title="Reiniciar" onClick={restart}><RotateCw size={16} aria-hidden /></button>
				<button type="button" className="btn" data-icon aria-label="Desligar" title="Desligar" onClick={shutDown}><Power size={16} aria-hidden /></button>
			</div>
		</div>
	)
}

function PowerScreen({ phase }: { phase: string }) {
	const message = useReactive(powerMessage)
	const buttonReference = useRef<HTMLButtonElement>(null)
	const dark = phase === 'off' || phase === 'suspended'
	useEffect(() => buttonReference.current?.focus(), [dark])
	if (dark) {
		return (
			<div className="power-screen" data-phase={phase}>
				<button ref={buttonReference} type="button" className="power-button" aria-label={phase === 'off' ? 'Ligar' : 'Acordar'} onClick={wake}><Power size={30} aria-hidden /></button>
				<small>{phase === 'off' ? 'Desligado. Aperte o botão ou uma tecla para ligar.' : 'Suspenso. Aperte uma tecla para voltar.'}</small>
			</div>
		)
	}
	return (
		<div className="power-screen" data-phase={phase} role="status">
			<span className="power-logo"><LayoutGrid size={40} aria-hidden /></span>
			<span className="power-dots" aria-hidden><i /><i /><i /><i /></span>
			<p>{message}…</p>
		</div>
	)
}

export function SystemScreen() {
	const phase = useReactive(systemPhase)
	if (phase === 'desktop') return null
	if (phase === 'login' || phase === 'locked') return <LoginScreen key={phase} />
	if (phase === 'resting') return <div className="rest-screen" role="img" aria-label="Descanso de tela"><div><div><ClockFace /></div></div></div>
	return <PowerScreen phase={phase} />
}
