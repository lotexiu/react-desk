import { keysDialog } from '@lotexiu/atlas/shell/key-shortcuts'
import { KeysGuide } from '../ui/keys-guide'
import { DialogView } from '../ui/overlay-controls'

export function KeysDialog() {
	return <DialogView control={keysDialog} title="Atalhos de teclado" width="min(920px, 94vw)" actions={<KeysGuide focusSearch />} />
}
