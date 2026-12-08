import { AXES, AXIS_LABELS } from '../../domain/zones'
import type { Axis } from '../../domain/types'
import { Chip } from '../../ui/Chip'

export function GoalsStep({ value, onChange }: { value: Axis[]; onChange: (next: Axis[]) => void }) {
  const toggle = (axis: Axis) =>
    onChange(value.includes(axis) ? value.filter((a) => a !== axis) : [...value, axis])
  return (
    <section className="step">
      <h1 className="t-titre-ecran">Ce que tu veux améliorer</h1>
      <p className="t-secondaire">Choisis ce qui compte le plus pour toi.</p>
      <div className="chip-row">
        {AXES.map((axis) => (
          <Chip key={axis} selected={value.includes(axis)} onClick={() => toggle(axis)}>
            {AXIS_LABELS[axis]}
          </Chip>
        ))}
      </div>
    </section>
  )
}
