import { useReactive } from '@lotexiu/react'
import { account, avatarMarkup } from '@lotexiu/atlas/system/account'

export function Avatar() {
	return <span className="avatar" aria-hidden dangerouslySetInnerHTML={{ __html: avatarMarkup(useReactive(account)) }} />
}

export function AccountName() {
	return <span>{useReactive(account).name}</span>
}
