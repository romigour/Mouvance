import { useState } from 'react'
import type { TestItem } from '../../catalog/testProtocol'
import { formatClock } from '../../app/format'
import { Figure } from '../../figure/Figure'
import { Button } from '../../ui/Button'
import { useStopwatch } from './useStopwatch'

const StopIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor" />
  </svg>
)

type TimedItem = Extract<TestItem, { kind: 'timed' }>

export function TimedStep({
  item,
  side,
  record,
  busy,
  onDone,
}: {
  item: TimedItem
  side?: 'left' | 'right'
  /** Meilleur temps connu au dernier test, en secondes. */
  record?: number
  busy: boolean
  onDone: (seconds: number) => void
}) {
  const watch = useStopwatch()
  const [stopped, setStopped] = useState(false)

  const stop = () => {
    watch.stop()
    setStopped(true)
  }
  const redo = () => {
    watch.reset()
    setStopped(false)
  }

  return (
    <>
      <div className="test-body">
        <div className="test-heading">
          {side && <span className="test-badge t-etiquette">{side === 'left' ? 'CÔTÉ GAUCHE' : 'CÔTÉ DROIT'}</span>}
          <h2 className="t-titre-carte test-name">{item.name}</h2>
          <p className="t-corps test-instruction">{item.instruction}</p>
        </div>
        <div className="test-figure">
          <Figure spec={item.figure} mode="still" label={item.name} />
        </div>
        <p className="t-chrono-test test-clock" aria-live="off">
          {formatClock(watch.seconds)}
        </p>
        <p className="t-secondaire test-record">
          Record précédent : {record === undefined ? '—' : formatClock(record)}
        </p>
      </div>
      <footer className="test-footer">
        {watch.running ? (
          <Button variant="ink" tall icon={<StopIcon />} onClick={stop}>
            Stop, je lâche
          </Button>
        ) : stopped ? (
          <div className="test-footer-pair">
            <Button variant="secondary" onClick={redo}>
              Refaire
            </Button>
            <Button disabled={busy} onClick={() => onDone(watch.seconds)}>
              Suivant
            </Button>
          </div>
        ) : (
          <Button onClick={watch.start}>Démarrer</Button>
        )}
      </footer>
    </>
  )
}
