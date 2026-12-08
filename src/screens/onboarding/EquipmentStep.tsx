import { EQUIPMENT_LABELS } from '../../domain/zones'
import type { Equipment } from '../../domain/types'
import { IconCheck } from '../../ui/icons'

const EQUIPMENT = Object.keys(EQUIPMENT_LABELS) as Equipment[]

export function EquipmentStep({
  value,
  onChange,
}: {
  value: Equipment[]
  onChange: (next: Equipment[]) => void
}) {
  const toggle = (item: Equipment) =>
    onChange(value.includes(item) ? value.filter((e) => e !== item) : [...value, item])
  return (
    <section className="step">
      <h1 className="t-titre-ecran">Ton matériel</h1>
      <p className="t-corps t-soft">Coche ce que tu as sous la main. Sans rien, tout reste faisable.</p>
      <div className="equipment-grid">
        {EQUIPMENT.map((item) => {
          const selected = value.includes(item)
          return (
            <button
              key={item}
              type="button"
              className="equipment-tile"
              aria-pressed={selected}
              onClick={() => toggle(item)}
            >
              <span className="equipment-box">{selected && <IconCheck size={16} />}</span>
              <span className="equipment-text">
                <span className="t-intitule">{EQUIPMENT_LABELS[item]}</span>
                {item === 'mat' && <span className="equipment-hint">conseillé</span>}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
