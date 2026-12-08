import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { useRepos } from '../../app/data'
import type { Axis, Equipment } from '../../domain/types'
import { Button } from '../../ui/Button'
import { IconBack } from '../../ui/icons'
import { EquipmentStep } from './EquipmentStep'
import { GoalsStep } from './GoalsStep'
import { SportsStep } from './SportsStep'
import { cleanSports } from './sports'
import type { SportsValue } from './sports'
import { TestIntro } from './TestIntro'
import './onboarding.css'

const STEP_NAMES = ['Sports', 'Matériel', 'Objectifs', 'Test']

export default function OnboardingPage() {
  const repos = useRepos()
  const navigate = useNavigate()
  const [checked, setChecked] = useState(false)
  const [step, setStep] = useState(0)
  const [sports, setSports] = useState<SportsValue>({ sports: [] })
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [goals, setGoals] = useState<Axis[]>([])

  // Un profil existant n'est cherché qu'au montage : l'enregistrement de l'étape 3 ne doit pas nous renvoyer.
  useEffect(() => {
    let current = true
    repos.profile.get().then((existing) => {
      if (!current) return
      if (existing) navigate('/', { replace: true })
      else setChecked(true)
    })
    return () => {
      current = false
    }
  }, [repos, navigate])

  if (!checked) return null

  const next = async () => {
    if (step === 2) {
      const { sports: chosen, otherSport } = cleanSports(sports)
      await repos.profile.save({
        sports: chosen,
        ...(otherSport ? { otherSport } : {}),
        equipment,
        goals,
        voiceEnabled: true,
        endWithBreathing: true,
        createdAt: new Date().toISOString(),
      })
    }
    setStep(step + 1)
  }

  return (
    <div className="onboarding">
      <header className="onboarding-head">
        {step > 0 ? (
          <button
            type="button"
            className="topbar-action"
            aria-label="Étape précédente"
            onClick={() => setStep(step - 1)}
          >
            <IconBack />
          </button>
        ) : (
          <span className="onboarding-head-space" />
        )}
        <p className="onboarding-head-title">Création du profil</p>
        <p className="onboarding-head-count">{step + 1} / 4</p>
      </header>
      <ol className="onboarding-steps" aria-label="Étapes">
        {STEP_NAMES.map((name, i) => (
          <li key={name} aria-current={i === step ? 'step' : undefined}>
            <span className={`onboarding-seg${i <= step ? ' onboarding-seg--done' : ''}`} />
            <span className={`onboarding-step-name${i === step ? ' onboarding-step-name--current' : ''}`}>
              {name}
            </span>
          </li>
        ))}
      </ol>
      {step === 0 && <SportsStep value={sports} onChange={setSports} />}
      {step === 1 && <EquipmentStep value={equipment} onChange={setEquipment} />}
      {step === 2 && <GoalsStep value={goals} onChange={setGoals} />}
      {step === 3 && <TestIntro />}
      {step < 3 && (
        <div className="onboarding-bar">
          {step > 0 ? (
            <Button variant="secondary" onClick={() => setStep(step - 1)}>
              Précédent
            </Button>
          ) : (
            <span />
          )}
          <Button onClick={() => void next()}>Suivant</Button>
        </div>
      )}
    </div>
  )
}
