import { Navigate, useNavigate } from 'react-router'
import { useLoad, useRepos } from '../../app/data'
import { computePriorities, PRIORITY_COUNT } from '../../domain/levels'
import { defaultPlan } from '../../domain/plan'
import { AXES, AXIS_SHORT_LABELS } from '../../domain/zones'
import { Button } from '../../ui/Button'
import { LevelDots } from '../../ui/LevelDots'
import './test.css'

export default function TestResultPage() {
  const repos = useRepos()
  const navigate = useNavigate()
  const data = useLoad(async (r) => {
    const results = await r.testResults.list()
    return { last: results[results.length - 1], profile: await r.profile.get() }
  }, [])
  if (data.status === 'loading') return null
  const { last, profile } = data.value
  if (!last) return <Navigate to="/" replace />
  if (!profile) return null

  const priorities = computePriorities(last.levels, profile)
  const top = priorities.slice(0, PRIORITY_COUNT)

  const seePlan = async () => {
    if (!(await repos.plan.get())) await repos.plan.save(defaultPlan(priorities))
    navigate('/plan')
  }

  return (
    <div className="test test--result">
      <header className="result-head">
        <p className="t-etiquette result-eyebrow">Résultat du test</p>
        <h1 className="t-titre-ecran">Ton profil</h1>
        <p className="t-corps result-intro">Un niveau de 1 à 4 par zone. Tes séances commencent par tes priorités.</p>
      </header>
      <ul className="result-list">
        {AXES.map((axis) => {
          const priority = top.includes(axis)
          return (
            <li key={axis} className="result-row">
              <span className="result-name">
                <span className="t-intitule">{AXIS_SHORT_LABELS[axis]}</span>
                {priority && <span className="result-priority t-etiquette">PRIORITÉ</span>}
              </span>
              <LevelDots
                level={last.levels[axis]}
                label={`${AXIS_SHORT_LABELS[axis]} : niveau ${last.levels[axis]} sur 4${priority ? ', priorité' : ''}`}
              />
            </li>
          )
        })}
      </ul>
      <footer className="test-footer">
        <Button onClick={() => void seePlan()}>Voir mon plan</Button>
      </footer>
    </div>
  )
}
