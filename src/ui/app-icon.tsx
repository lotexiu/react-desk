import { Activity, AppWindow, AudioLines, BarChart3, BookOpen, CalendarDays, ChartLine, Code, Coins, ExternalLink, FormInput, Gauge, Globe, Grid3x3, Hash, History, Image, LayoutGrid, MapIcon, MessageSquarePlus, Palette, PieChart, Radar, Rows3, ScatterChart, Settings, SlidersHorizontal, StickyNote, TextSearch, Timer, TrendingUp, Workflow } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const APP_ICONS: Readonly<Record<string, LucideIcon>> = { Activity, AppWindow, AudioLines, BarChart3, BookOpen, CalendarDays, ChartLine, Code, Coins, ExternalLink, FormInput, Gauge, Globe, Grid3x3, Hash, History, Image, LayoutGrid, MapIcon, MessageSquarePlus, Palette, PieChart, Radar, Rows3, ScatterChart, Settings, SlidersHorizontal, StickyNote, TextSearch, Timer, TrendingUp, Workflow }

export function AppIcon({ name, size = 16 }: { name: string; size?: number }) {
	const Icon = APP_ICONS[name] ?? AppWindow
	return <Icon size={size} aria-hidden />
}
