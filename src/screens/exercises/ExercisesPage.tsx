import { Link, useSearchParams } from 'react-router'
import { useLoad } from '../../app/data'
import { CATALOG } from '../../catalog'
import type { Equipment, ExerciseType, Zone } from '../../domain/types'
import { EQUIPMENT_LABELS, KIND_LABELS, ZONES, ZONE_LABELS } from '../../domain/zones'
import { Figure } from '../../figure/Figure'
import { Chip } from '../../ui/Chip'
import { IconChevron } from '../../ui/icons'
import { filterExercises } from './filters'
import './exercises.css'

const TYPES: ExerciseType[] = ['mobility', 'core', 'balance', 'breathing']
const EQUIPMENTS = Object.keys(EQUIPMENT_LABELS) as Equipment[]

function parseType(v: string | null): ExerciseType | undefined {
  return TYPES.find((t) => t === v)
}
function parseZone(v: string | null): Zone | undefined {
  return ZONES.find((z) => z === v)
}
function parseEquipment(v: string | null): Equipment | 'none' | undefined {
  return v === 'none' ? 'none' : EQUIPMENTS.find((q) => q === v)
}

function Menu({
  name,
  value,
  text,
  onChange,
  children,
}: {
  name: string
  value: string
  text: string
  onChange: (value: string) => void
  children: React.ReactNode
}) {
  return (
    <div className="menu-pill">
      <span className="menu-pill-text">{text}</span>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 9l6 6 6-6" />
      </svg>
      <select className="menu-pill-select" aria-label={name} value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
    </div>
  )
}

export default function ExercisesPage() {
  const [params, setParams] = useSearchParams()
  const avoidedState = useLoad((repos) => repos.avoided.list(), [])
  const type = parseType(params.get('type'))
  const zone = parseZone(params.get('zone'))
  const equipment = parseEquipment(params.get('eq'))

  const avoidedIds = avoidedState.status === 'ready' ? avoidedState.value : []
  const avoidedInCatalog = avoidedIds.filter((id) => CATALOG.some((e) => e.id === id))
  const avoidedCount = avoidedInCatalog.length
  const avoidedOnly = params.get('evites') === '1' && avoidedCount > 0

  const list = filterExercises(CATALOG, { type, zone, equipment, avoidedOnly }, avoidedInCatalog)

  const setParam = (key: string, value: string | undefined) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  return (
    <div className="exercises">
      <h1 className="t-titre-ecran exercises-title">Exercices</h1>
      <div className="exercises-filters">
        <div className="exercises-row exercises-row--types">
          <Chip selected={!type} onClick={() => setParam('type', undefined)}>
            Tous
          </Chip>
          {TYPES.map((t) => (
            <Chip key={t} selected={type === t} onClick={() => setParam('type', t)}>
              {KIND_LABELS[t]}
            </Chip>
          ))}
        </div>
        <div className="exercises-row">
          <Menu
            name="Zone"
            value={zone ?? ''}
            text={zone ? ZONE_LABELS[zone] : 'Zone'}
            onChange={(v) => setParam('zone', v)}
          >
            <option value="">Toutes</option>
            {ZONES.map((z) => (
              <option key={z} value={z}>
                {ZONE_LABELS[z]}
              </option>
            ))}
          </Menu>
          <Menu
            name="Matériel"
            value={equipment ?? ''}
            text={equipment ? (equipment === 'none' ? 'Sans matériel' : EQUIPMENT_LABELS[equipment]) : 'Matériel'}
            onChange={(v) => setParam('eq', v)}
          >
            <option value="">Tout</option>
            <option value="none">Sans matériel</option>
            {EQUIPMENTS.map((q) => (
              <option key={q} value={q}>
                {EQUIPMENT_LABELS[q]}
              </option>
            ))}
          </Menu>
          {avoidedCount > 0 && (
            <Chip selected={avoidedOnly} onClick={() => setParam('evites', avoidedOnly ? undefined : '1')}>
              {`Évités · ${avoidedCount}`}
            </Chip>
          )}
        </div>
      </div>
      <p className="exercises-total">{`${list.length} exercice${list.length > 1 ? 's' : ''}`}</p>
      <ul className="exercises-list">
        {list.map((e) => (
          <li key={e.id}>
            <Link to={`/exercices/${e.id}`} className="exercise-row">
              <span className="exercise-thumb">
                <Figure spec={e.figure} mode="still" label={e.name} />
              </span>
              <span className="exercise-text">
                <span className="exercise-name">
                  <span className="t-intitule">{e.name}</span>
                  {avoidedInCatalog.includes(e.id) && <span className="exercise-badge">Évité</span>}
                </span>
                <span className="t-secondaire">
                  {e.zones.length > 0 && e.type !== 'breathing'
                    ? `${KIND_LABELS[e.type]} · ${ZONE_LABELS[e.zones[0]].toLowerCase()}`
                    : KIND_LABELS[e.type]}
                </span>
              </span>
              <IconChevron />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
