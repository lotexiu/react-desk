import { Activity, AppWindow, AudioLines, BarChart3, BellOff, Bird, BookOpen, Calculator, CalendarDays, Camera, Cat, ChartLine, Code, Coffee, Coins, Dog, Download, ExternalLink, File, FileText, Film, Fish, Flame, Folder, FormInput, GalleryVerticalEnd, Gauge, Ghost, Globe, Grid3x3, Hash, History, House, Image, Images, LayoutGrid, Leaf, Library, Lock, LogOut, MapIcon, MessageSquarePlus, Monitor, Moon, Music, Palette, PieChart, Power, Radar, Rocket, RotateCcw, RotateCw, Rows3, ScanLine, ScatterChart, Settings, SlidersHorizontal, SquareStack, SquareTerminal, StickyNote, Sun, Sunrise, Table2, TextSearch, Timer, Trash2, TrendingUp, Volume2, Workflow } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const APP_ICONS: Readonly<Record<string, LucideIcon>> = { Activity, AppWindow, AudioLines, BarChart3, BellOff, Bird, BookOpen, Calculator, CalendarDays, Camera, Cat, ChartLine, Code, Coffee, Coins, Dog, Download, ExternalLink, File, FileText, Film, Fish, Flame, Folder, FormInput, GalleryVerticalEnd, Gauge, Ghost, Globe, Grid3x3, Hash, History, House, Image, Images, LayoutGrid, Leaf, Library, Lock, LogOut, MapIcon, MessageSquarePlus, Monitor, Moon, Music, Palette, PieChart, Power, Radar, Rocket, RotateCcw, RotateCw, Rows3, ScanLine, ScatterChart, Settings, SlidersHorizontal, SquareStack, SquareTerminal, StickyNote, Sun, Sunrise, Table2, TextSearch, Timer, Trash2, TrendingUp, Volume2, Workflow }

export function AppIcon({ name, size = 16 }: { name: string; size?: number }) {
	const Icon = APP_ICONS[name] ?? AppWindow
	return <Icon size={size} aria-hidden />
}
