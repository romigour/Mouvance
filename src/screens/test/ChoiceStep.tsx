import { useState } from 'react'
import type { TestItem } from '../../catalog/testProtocol'
import type { Level } from '../../domain/types'
import { Figure } from '../../figure/Figure'
import { Button } from '../../ui/Button'
import { IconCheck } from '../../ui/icons'

type ChoiceItem = Extract<TestItem, { kind: 'choice' }>

export function ChoiceStep({
  item,
  busy,
  onDone,
}: {
  item: ChoiceItem
  busy: boolean
  onDone: (choice: Level) => void
}) {
  const [choice, setChoice] = useState<number>()

  return (
    <>
      <div className="test-body">
        <div className="test-heading">
          <h2 className="t-titre-carte test-name">{item.name}</h2>
          <p className="t-corps test-instruction">{item.instruction}</p>
        </div>
        <div className="test-cards">
          {item.options.map((option, i) => (
            <button
              key={option.label}
              type="button"
              className="test-card"
              aria-pressed={choice === i}
              onClick={() => setChoice(i)}
            >
              {choice === i && (
                <span className="test-card-check">
                  <IconCheck size={16} />
                </span>
              )}
              <span className="test-card-figure" aria-hidden="true">
                <Figure spec={option.figure} mode="still" label={option.label} />
              </span>
              <span className="test-card-label t-intitule">{option.label}</span>
            </button>
          ))}
        </div>
      </div>
      <footer className="test-footer">
        <Button disabled={choice === undefined || busy} onClick={() => onDone((choice! + 1) as Level)}>
          Suivant
        </Button>
      </footer>
    </>
  )
}
