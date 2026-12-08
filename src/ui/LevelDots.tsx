import type { Level } from '../domain/types'

const DOTS: Level[] = [1, 2, 3, 4]

export function LevelDots({ level, gained, label }: { level: Level; gained?: boolean; label: string }) {
  return (
    <span className="level-dots" role="img" aria-label={label}>
      {DOTS.map((n) => {
        const classes = ['level-dot']
        if (n <= level) classes.push('level-dot--filled')
        if (gained && n === level) classes.push('level-dot--gained')
        return <span key={n} className={classes.join(' ')} />
      })}
    </span>
  )
}
