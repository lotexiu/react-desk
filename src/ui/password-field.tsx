import { useState } from 'react'
import type { ReactNode } from 'react'
import { Eye, EyeOff } from 'lucide-react'

type TPasswordFieldProps = { readonly label: string; readonly value: string; readonly onChange: (text: string) => void; readonly autoComplete: 'current-password' | 'new-password'; readonly autoFocus?: boolean; readonly children?: ReactNode }

export function PasswordField({ label, value, onChange, autoComplete, autoFocus, children }: TPasswordFieldProps) {
	const [visible, setVisible] = useState(false)
	return (
		<span className="password-field">
			<input className="field" type={visible ? 'text' : 'password'} aria-label={label} placeholder={label} autoComplete={autoComplete} autoFocus={autoFocus} value={value} onChange={(event) => onChange(event.target.value)} />
			<div>
				<button type="button" className="window-button" aria-label={visible ? 'Esconder senha' : 'Mostrar senha'} aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}</button>
				{children}
			</div>
		</span>
	)
}
