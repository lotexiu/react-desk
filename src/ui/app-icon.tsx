import { Activity, AppWindow, AudioLines, BookOpen, CalendarDays, ChartLine, Code, Coins, ExternalLink, FormInput, Globe, Grid3x3, Hash, History, Image, LayoutGrid, MapIcon, MessageSquarePlus, Palette, Rows3, Settings, SlidersHorizontal, StickyNote, TextSearch, Timer, Workflow } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const APP_ICONS: Readonly<Record<string, LucideIcon>> = { Activity, AppWindow, AudioLines, BookOpen, CalendarDays, ChartLine, Code, Coins, ExternalLink, FormInput, Globe, Grid3x3, Hash, History, Image, LayoutGrid, MapIcon, MessageSquarePlus, Palette, Rows3, Settings, SlidersHorizontal, StickyNote, TextSearch, Timer, Workflow }

export function AppIcon({ name, size = 16 }: { name: string; size?: number }) {
	const Icon = APP_ICONS[name] ?? AppWindow
	return <Icon size={size} aria-hidden />
}
