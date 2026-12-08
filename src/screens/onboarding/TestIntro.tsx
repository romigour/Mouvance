import { useNavigate } from 'react-router'
import { Button } from '../../ui/Button'
import { IconInfo } from '../../ui/icons'

export function HealthNote() {
  return (
    <aside className="health-note">
      <IconInfo />
      <p className="t-secondaire health-text">
        Mouvance ne remplace pas un avis médical. Ne force jamais sur une douleur : arrête-toi et adapte.
      </p>
    </aside>
  )
}

export function TestIntro() {
  const navigate = useNavigate()
  return (
    <>
      <section className="step">
        <h1 className="t-titre-ecran">Le test de départ</h1>
        <p className="t-corps">Environ 10 minutes, 9 épreuves. Prends un peu de place et un mur.</p>
        <HealthNote />
      </section>
      <div className="onboarding-bar onboarding-bar--stack">
        <Button onClick={() => navigate('/test')}>Commencer le test</Button>
        <Button variant="secondary" onClick={() => navigate('/')}>
          Plus tard
        </Button>
      </div>
    </>
  )
}
