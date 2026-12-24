import { useRef, useState } from 'react'
import { ImagePlus, KeyRound } from 'lucide-react'
import { useReactive } from '@lotexiu/react'
import { account, accountProblem, AVATAR_ICONS, changePassword, chooseAvatarIcon, chooseAvatarImage, hasPassword, isAvatarIcon, NAME_LIMIT, renameAccount } from '@lotexiu/atlas/system/account'
import { notify } from '@lotexiu/atlas/core/notifications'
import { openAppById } from '@lotexiu/atlas/shell/actions'
import { AppIcon } from '../../ui/app-icon'
import { Avatar } from '../../ui/avatar'
import { PasswordField } from '../../ui/password-field'

function PasswordForm({ close }: { close: () => void }) {
	const secured = useReactive(hasPassword)
	const [current, setCurrent] = useState('')
	const [next, setNext] = useState('')
	const [hint, setHint] = useState('')
	const save = async () => {
		if (!(await changePassword(current, next, hint))) return
		notify(next === '' ? 'Conta sem senha' : 'Senha guardada', next === '' ? 'Agora é só apertar Entrar.' : 'Ela será pedida ao entrar e ao desbloquear.')
		close()
	}
	return (
		<form className="grid" style={{ gap: 8 }} onSubmit={(event) => { event.preventDefault(); void save() }}>
			{secured && <PasswordField label="Senha atual" autoComplete="current-password" autoFocus value={current} onChange={setCurrent} />}
			<PasswordField label={secured ? 'Senha nova (vazia remove)' : 'Senha nova'} autoComplete="new-password" autoFocus={!secured} value={next} onChange={setNext} />
			{next !== '' && <input className="field" aria-label="Dica" placeholder="Dica para lembrar (opcional)" value={hint} onChange={(event) => setHint(event.target.value)} />}
			<div className="row">
				<button type="submit" className="btn" data-size="small" data-kind="primary" disabled={!secured && next === ''}>Guardar</button>
				<button type="button" className="btn" data-size="small" onClick={close}>Cancelar</button>
			</div>
		</form>
	)
}

export function AccountCard() {
	const { name, picture } = useReactive(account)
	const secured = useReactive(hasPassword)
	const problem = useReactive(accountProblem)
	const [editing, setEditing] = useState(false)
	const inputReference = useRef<HTMLInputElement>(null)
	return (
		<div className="card">
			<h3>Conta</h3>
			<div className="account-head">
				<Avatar />
				<div className="grid grow" style={{ gap: 8 }}>
					<input key={name} className="field" aria-label="Seu nome" maxLength={NAME_LIMIT} defaultValue={name} onBlur={(event) => renameAccount(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur() }} />
					<div className="row" style={{ gap: 6 }}>
						<button type="button" className="btn" data-size="small" onClick={() => inputReference.current?.click()}><ImagePlus size={14} aria-hidden /> Escolher foto</button>
						<button type="button" className="btn" data-size="small" onClick={() => openAppById('camera')}>Tirar foto</button>
						<input ref={inputReference} type="file" accept="image/*" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file !== undefined) void chooseAvatarImage(file); event.target.value = '' }} />
					</div>
				</div>
			</div>
			<div className="avatar-choices">
				<button type="button" className="avatar-choice" aria-label="Iniciais" title="Iniciais" aria-pressed={picture === undefined} onClick={() => chooseAvatarIcon(undefined)}><b>Aa</b></button>
				{AVATAR_ICONS.map((icon) => <button key={icon} type="button" className="avatar-choice" aria-label={`Desenho ${icon}`} aria-pressed={isAvatarIcon(picture, icon)} onClick={() => chooseAvatarIcon(icon)}><AppIcon name={icon} size={20} /></button>)}
			</div>
			{editing ? <PasswordForm close={() => setEditing(false)} /> : <div className="row"><button type="button" className="btn" data-size="small" onClick={() => { accountProblem.set(undefined); setEditing(true) }}><KeyRound size={14} aria-hidden /> {secured ? 'Trocar ou remover a senha' : 'Criar uma senha'}</button></div>}
			{problem !== undefined && <p className="small" role="alert" style={{ color: 'var(--danger)' }}>{problem}</p>}
			<p className="muted small">A conta fica só neste navegador. A senha é guardada embaralhada e serve contra curiosos: quem mexe nas ferramentas do navegador consegue passar por ela.</p>
		</div>
	)
}
