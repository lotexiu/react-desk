import type { ReactNode } from 'react'

export function Setting({ label, children }: { label: string; children: ReactNode }) {
	return (
		<div className="row">
			<span className="small settings-label">{label}</span>
			<div className="grow">{children}</div>
		</div>
	)
}
