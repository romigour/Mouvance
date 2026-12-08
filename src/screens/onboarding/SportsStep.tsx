import { SPORT_LABELS } from '../../domain/zones'
import type { Sport } from '../../domain/types'
import { Chip } from '../../ui/Chip'

import type { SportsValue } from './sports'

const SPORTS = Object.keys(SPORT_LABELS) as Sport[]

export function SportsStep({
  value,
  onChange,
}: {
  value: SportsValue
  onChange: (next: SportsValue) => void
}) {
  const toggle = (sport: Sport) => {
    if (value.sports.includes(sport)) {
      const sports = value.sports.filter((s) => s !== sport)
      onChange({ sports, otherSport: sport === 'other' ? undefined : value.otherSport })
    } else {
      onChange({ ...value, sports: [...value.sports, sport] })
    }
  }
  return (
    <section className="step">
      <h1 className="t-titre-ecran">Tes sports</h1>
      <p className="t-secondaire">Coche ce que tu pratiques.</p>
      <div className="chip-row">
        {SPORTS.map((sport) => (
          <Chip key={sport} selected={value.sports.includes(sport)} onClick={() => toggle(sport)}>
            {SPORT_LABELS[sport]}
          </Chip>
        ))}
      </div>
      {value.sports.includes('other') && (
        <label className="field">
          <span className="t-intitule">Ton sport</span>
          <input
            className="field-input t-corps"
            type="text"
            value={value.otherSport ?? ''}
            onChange={(e) => onChange({ ...value, otherSport: e.target.value })}
          />
        </label>
      )}
    </section>
  )
}
