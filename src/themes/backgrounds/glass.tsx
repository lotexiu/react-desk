const ORBS = ['one', 'two', 'three', 'four', 'five']

export function GlassBackground() {
	return (
		<div className="bg-glass">
			{ORBS.map((name) => (
				<span key={name} className={`bg-glass-orb bg-glass-orb-${name}`}>
					<i className="bg-glass-core mouse-follow" />
				</span>
			))}
		</div>
	)
}
