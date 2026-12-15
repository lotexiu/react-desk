export function NeonBackground() {
	return (
		<div className="bg-neon">
			<div className="bg-neon-sun" />
			<div className="bg-neon-grid" />
		</div>
	)
}

export function PaperBackground() {
	return <div className="bg-paper" />
}

export function BrutalBackground() {
	return (
		<div className="bg-brutal">
			<span className="bg-brutal-shape bg-brutal-circle" />
			<span className="bg-brutal-shape bg-brutal-square" />
			<span className="bg-brutal-shape bg-brutal-triangle" />
		</div>
	)
}

export function RetroBackground() {
	return <div className="bg-retro" />
}
