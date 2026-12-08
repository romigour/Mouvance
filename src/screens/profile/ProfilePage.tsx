import { Link } from 'react-router'
import { useLoad, useRepos } from '../../app/data'
import { formatShortDate } from '../../app/format'
import { nextTestDate } from '../../domain/progress'
import type { Profile } from '../../domain/types'
import { AXIS_LABELS, EQUIPMENT_LABELS, SPORT_LABELS } from '../../domain/zones'
import { IconChevron, IconClock } from '../../ui/icons'
import { Toggle } from '../../ui/Toggle'
import { TopBar } from '../../ui/TopBar'
import { HealthNote } from '../onboarding/TestIntro'
import './profile.css'

const summarize = (labels: string[]) => (labels.length > 0 ? labels.join(', ') : 'Aucun')

function sportsSummary(profile: Profile): string {
  return summarize(
    profile.sports.map((s) => (s === 'other' && profile.otherSport ? profile.otherSport : SPORT_LABELS[s])),
  )
}

function SummaryRow({ to, title, summary }: { to: string; title: string; summary: string }) {
  return (
    <li>
      <Link to={to} className="row">
        <span className="row-text">
          <span className="t-intitule">{title}</span>
          <span className="t-secondaire row-summary">{summary}</span>
        </span>
        <IconChevron />
      </Link>
    </li>
  )
}

export default function ProfilePage() {
  const repos = useRepos()
  const data = useLoad(async (r) => ({
      profile: await r.profile.get(),
      results: await r.testResults.list(),
      today: new Date(),
    }), [])
  if (data.status === 'loading' || !data.value.profile) return null
  const { profile, results, today } = data.value

  const setSwitch = async (patch: Pick<Profile, 'voiceEnabled'> | Pick<Profile, 'endWithBreathing'>) => {
    await repos.profile.save({ ...profile, ...patch })
    data.reload()
  }

  const last = results[results.length - 1]
  const testLine = last
    ? `Dernier : ${formatShortDate(new Date(last.date))} · prochain : ${formatShortDate(nextTestDate(results, today))}`
    : 'Pas encore fait'

  return (
    <>
      <TopBar title="Profil" back={{ to: '/' }} />
      <div className="profile">
        <section>
          <h2 className="t-etiquette profile-section">Ton profil</h2>
          <ul className="rows">
            <SummaryRow to="/profil/sports" title="Sports" summary={sportsSummary(profile)} />
            <SummaryRow
              to="/profil/materiel"
              title="Matériel"
              summary={summarize(profile.equipment.map((e) => EQUIPMENT_LABELS[e]))}
            />
            <SummaryRow
              to="/profil/objectifs"
              title="Ce que tu veux améliorer"
              summary={summarize(profile.goals.map((a) => AXIS_LABELS[a]))}
            />
          </ul>
        </section>
        <section>
          <h2 className="t-etiquette profile-section">Séance</h2>
          <ul className="rows">
            <li className="row">
              <span className="row-text">
                <span className="t-intitule">Voix</span>
                <span className="t-secondaire">Annonces et décompte 3-2-1</span>
              </span>
              <Toggle
                label="Voix"
                checked={profile.voiceEnabled}
                onChange={(voiceEnabled) => void setSwitch({ voiceEnabled })}
              />
            </li>
            <li className="row">
              <span className="row-text">
                <span className="t-intitule">Finir par 1 min de respiration</span>
                <span className="t-secondaire">Retour au calme en fin de routine</span>
              </span>
              <Toggle
                label="Finir par 1 min de respiration"
                checked={profile.endWithBreathing}
                onChange={(endWithBreathing) => void setSwitch({ endWithBreathing })}
              />
            </li>
          </ul>
        </section>
        <section>
          <h2 className="t-etiquette profile-section">Test</h2>
          <Link to="/test" className="row row--card">
            <span className="row-icon">
              <IconClock />
            </span>
            <span className="row-text">
              <span className="t-intitule">Refaire le test</span>
              <span className="t-secondaire">{testLine}</span>
            </span>
            <IconChevron />
          </Link>
        </section>
        <HealthNote />
      </div>
    </>
  )
}
