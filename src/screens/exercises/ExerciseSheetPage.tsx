import { Link, useParams } from 'react-router'
import { secondsText, formatShortDate } from '../../app/format'
import { useLoad, useRepos } from '../../app/data'
import { findExercise } from '../../catalog'
import type { Variant } from '../../domain/types'
import { EQUIPMENT_LABELS, KIND_LABELS, ZONE_LABELS } from '../../domain/zones'
import { Figure } from '../../figure/Figure'
import { Button } from '../../ui/Button'
import { TopBar } from '../../ui/TopBar'
import './exercises.css'

const BACK = { to: '/exercices', label: 'Exercices' }

function VariantCard({ title, variant }: { title: string; variant: Variant }) {
  const target = variant.exerciseId && findExercise(variant.exerciseId) ? variant.exerciseId : undefined
  const content = (
    <>
      <span className="variant-title">{title}</span>
      <span className="variant-text">{variant.text}</span>
    </>
  )
  return target ? (
    <Link to={`/exercices/${target}`} className="variant">
      {content}
    </Link>
  ) : (
    <div className="variant">{content}</div>
  )
}

function AvoidedBox({ id }: { id: string }) {
  const repos = useRepos()
  const state = useLoad((r) => r.avoided.get(id), [id])
  if (state.status !== 'ready' || !state.value) return null
  const { since } = state.value
  const release = () => {
    repos.avoided.remove(id).then(state.reload, (error: unknown) => console.error('Retrait impossible', error))
  }
  return (
    <div className="avoided-box">
      <div className="avoided-text">
        <p className="avoided-title">Exercice évité</p>
        {since && <p className="avoided-date">{`Remplacé le ${formatShortDate(new Date(since))}`}</p>}
      </div>
      <div className="avoided-action">
        <Button variant="secondary" onClick={release}>
          Ne plus éviter
        </Button>
      </div>
    </div>
  )
}

export default function ExerciseSheetPage() {
  const { id = '' } = useParams()
  const exercise = findExercise(id)

  if (!exercise) {
    return (
      <div className="sheet">
        <TopBar back={BACK} />
        <p className="t-corps">Exercice introuvable</p>
        <Link to="/exercices" className="sheet-link t-intitule">
          Retour aux exercices
        </Link>
      </div>
    )
  }

  const duration = exercise.unilateral ? `${secondsText(exercise.durationSec)} / côté` : secondsText(exercise.durationSec)
  const equipment = exercise.equipment.length > 0 ? exercise.equipment.map((q) => EQUIPMENT_LABELS[q]) : ['Sans matériel']

  return (
    <div className="sheet">
      <TopBar back={BACK} />
      <div className="sheet-body">
        <h1 className="t-titre-ecran sheet-title">{exercise.name}</h1>
        <ul className="sheet-tags" aria-label="Caractéristiques">
          <li className="sheet-tag sheet-tag--accent">{KIND_LABELS[exercise.type]}</li>
          {exercise.zones.map((z) => (
            <li key={z} className="sheet-tag sheet-tag--accent">
              {ZONE_LABELS[z]}
            </li>
          ))}
          <li className="sheet-tag">{`Niveau ${exercise.level}`}</li>
          {equipment.map((label) => (
            <li key={label} className="sheet-tag">
              {label}
            </li>
          ))}
          <li className="sheet-tag">{duration}</li>
        </ul>
        <div className="sheet-figure">
          <Figure spec={exercise.figure} mode="steps" label={exercise.name} />
        </div>
        <section className="sheet-section">
          <h2 className="t-etiquette sheet-heading">À faire</h2>
          <ol className="sheet-list" aria-label="À faire">
            {exercise.cues.map((cue, i) => (
              <li key={cue} className="sheet-item t-corps">
                <span className="sheet-number" aria-hidden="true">
                  {i + 1}
                </span>
                {cue}
              </li>
            ))}
          </ol>
        </section>
        <section className="sheet-section">
          <h2 className="t-etiquette sheet-heading">À éviter</h2>
          <ul className="sheet-list" aria-label="À éviter">
            {exercise.mistakes.map((mistake) => (
              <li key={mistake} className="sheet-item t-corps">
                <svg className="sheet-cross" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M9 9l6 6M15 9l-6 6" />
                </svg>
                {mistake}
              </li>
            ))}
          </ul>
        </section>
        {(exercise.easier || exercise.harder) && (
          <div className="sheet-variants">
            {exercise.easier && <VariantCard title="Plus facile" variant={exercise.easier} />}
            {exercise.harder && <VariantCard title="Plus dur" variant={exercise.harder} />}
          </div>
        )}
        <AvoidedBox key={exercise.id} id={exercise.id} />
      </div>
    </div>
  )
}
