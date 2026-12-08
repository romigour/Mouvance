import { useState } from 'react'
import { Navigate, useParams } from 'react-router'
import { useLoad, useRepos } from '../../app/data'
import { useBack } from '../../app/useBack'
import type { Axis, Equipment, Profile } from '../../domain/types'
import { Button } from '../../ui/Button'
import { TopBar } from '../../ui/TopBar'
import { EquipmentStep } from '../onboarding/EquipmentStep'
import { GoalsStep } from '../onboarding/GoalsStep'
import { SportsStep } from '../onboarding/SportsStep'
import { cleanSports } from '../onboarding/sports'
import type { SportsValue } from '../onboarding/sports'
import '../onboarding/onboarding.css'
import './profile.css'

const STEPS = ['sports', 'materiel', 'objectifs']

export default function ProfileEditPage() {
  const { step } = useParams()
  const profile = useLoad((r) => r.profile.get(), [])
  if (!step || !STEPS.includes(step)) return <Navigate to="/profil" replace />
  if (profile.status === 'loading' || !profile.value) return null
  return <Editor key={step} step={step} profile={profile.value} />
}

function Editor({ step, profile }: { step: string; profile: Profile }) {
  const repos = useRepos()
  const back = useBack('/profil')
  const [sports, setSports] = useState<SportsValue>({
    sports: profile.sports,
    otherSport: profile.otherSport,
  })
  const [equipment, setEquipment] = useState<Equipment[]>(profile.equipment)
  const [goals, setGoals] = useState<Axis[]>(profile.goals)

  const save = async () => {
    if (step === 'sports') {
      const { otherSport: _previous, ...rest } = profile
      const cleaned = cleanSports(sports)
      await repos.profile.save({
        ...rest,
        sports: cleaned.sports,
        ...(cleaned.otherSport ? { otherSport: cleaned.otherSport } : {}),
      })
    } else if (step === 'materiel') {
      await repos.profile.save({ ...profile, equipment })
    } else {
      await repos.profile.save({ ...profile, goals })
    }
    back()
  }

  return (
    <>
      <TopBar back={{ to: '/profil' }} />
      {step === 'sports' && <SportsStep value={sports} onChange={setSports} />}
      {step === 'materiel' && <EquipmentStep value={equipment} onChange={setEquipment} />}
      {step === 'objectifs' && <GoalsStep value={goals} onChange={setGoals} />}
      <div className="edit-save">
        <Button onClick={() => void save()}>Enregistrer</Button>
      </div>
    </>
  )
}
