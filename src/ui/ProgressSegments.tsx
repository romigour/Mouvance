export function ProgressSegments({ total, current, label }: { total: number; current: number; label: string }) {
  return (
    <div className="progress-segments" role="img" aria-label={label}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i < current ? 'progress-segment progress-segment--done' : 'progress-segment'} />
      ))}
    </div>
  )
}
