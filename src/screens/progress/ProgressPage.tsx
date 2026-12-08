import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useLoad } from '../../app/data'
import { useToday } from '../../app/useToday'
import { formatClock, formatShortDate, formatTotalTime, formatWeekdayDate } from '../../app/format'
import { TEST_PROTOCOL } from '../../catalog/testProtocol'
import { levelChanges, nextTestDate, sessionTotals, timedSeries, weekCompletion } from '../../domain/progress'
import { AXES, AXIS_SHORT_LABELS } from '../../domain/zones'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { IconPlan } from '../../ui/icons'
import { LevelDots } from '../../ui/LevelDots'
import { SelectPill } from '../../ui/SelectPill'
import { LineChart } from './LineChart'
import { deltaText, historyStart } from './stats'
import './progress.css'

const TIMED_ITEMS = TEST_PROTOCOL.filter((i) => i.kind === 'timed')
const MINUS = '−'

function levelDelta(delta: number): { text: string; suffix: string; positive: boolean } {
  if (delta > 0) return { text: `+${delta}`, suffix: `, plus ${delta}`, positive: true }
  if (delta < 0) return { text: `${MINUS}${-delta}`, suffix: `, moins ${-delta}`, positive: false }
  return { text: '=', suffix: ', inchangé', positive: false }
}

export default function ProgressPage() {
  const navigate = useNavigate()
  const [itemId, setItemId] = useState('plank')
  const now = useToday()
  const data = useLoad(async (r) => {
    const [sessions, results, plan, profile] = await Promise.all([
      r.sessions.list(),
      r.testResults.list(),
      r.plan.get(),
      r.profile.get(),
    ])
    return { sessions, results, plan, profile }
  }, [now])
  if (data.status === 'loading') return null
  const { sessions, results, plan, profile } = data.value

  const complete = sessions.filter((s) => s.complete)
  const start = historyStart(sessions, results)
  const week = weekCompletion(plan, complete, now, profile ? new Date(profile.createdAt) : undefined)
  const totalSec = sessionTotals(sessions).totalSec

  const item = TIMED_ITEMS.find((i) => i.id === itemId) ?? TIMED_ITEMS[0]
  const series = timedSeries(results, item.id)
  const delta = deltaText(series)
  const chartLabel = `${item.name} : ${series
    .map((p) => `${formatClock(p.seconds)} le ${formatShortDate(new Date(p.date))}`)
    .join(', ')}`

  const changes = levelChanges(results)
  const sortedDates = results.map((r) => new Date(r.date)).sort((a, b) => a.getTime() - b.getTime())
  const lastDate = sortedDates[sortedDates.length - 1]
  const previousDate = sortedDates.length > 1 ? sortedDates[sortedDates.length - 2] : undefined
  const compared = changes !== null && previousDate !== undefined

  return (
    <div className="progress">
      <header className="progress-head">
        <h1 className="t-titre-ecran">Progrès</h1>
        {start && <p className="t-secondaire">{`Depuis le ${formatShortDate(start)}`}</p>}
      </header>

      <dl className="progress-stats">
        <div className="progress-stat">
          <dt>séances</dt>
          <dd>{complete.length}</dd>
        </div>
        <div className="progress-stat">
          <dt>au total</dt>
          <dd>{formatTotalTime(totalSec)}</dd>
        </div>
        <div className="progress-stat">
          <dt>cette semaine</dt>
          <dd>{`${week.done} / ${week.planned}`}</dd>
        </div>
      </dl>

      <Card className="progress-card">
        <div className="progress-card-head">
          <div className="progress-card-title">
            <h2 className="progress-chart-title">{item.name}</h2>
            {delta && (
              <p className={`progress-delta${delta.positive ? ' progress-delta--up' : ''}`}>{delta.text}</p>
            )}
          </div>
          <SelectPill name="Épreuve" value={item.id} text="Épreuve" onChange={setItemId}>
            {TIMED_ITEMS.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </SelectPill>
        </div>
        {series.length > 0 ? (
          <LineChart points={series} label={chartLabel} />
        ) : (
          <p className="progress-empty">Le graphique apparaît après ton premier test.</p>
        )}
      </Card>

      <Card className="progress-card">
        {changes && lastDate ? (
          <>
            <div>
              <h2 className="progress-levels-title">Ton niveau par zone</h2>
              <p className="t-secondaire">
                {compared
                  ? `Test du ${formatShortDate(lastDate)}, comparé à celui du ${formatShortDate(previousDate)}`
                  : `Test du ${formatShortDate(lastDate)}`}
              </p>
            </div>
            <ul className="progress-levels">
              {AXES.map((axis) => {
                const { level, delta: d } = changes[axis]
                const change = compared ? levelDelta(d) : null
                const name = AXIS_SHORT_LABELS[axis]
                const label = `${name} : niveau ${level} sur 4${change?.suffix ?? ''}`
                return (
                  <li key={axis} className="progress-level">
                    <span className="progress-level-name">{name}</span>
                    <LevelDots level={level} gained={d > 0 && compared} label={label} />
                    <span
                      aria-hidden="true"
                      className={`progress-level-delta${change?.positive ? ' progress-delta--up' : ''}`}
                    >
                      {change?.text}
                    </span>
                  </li>
                )
              })}
            </ul>
            <div className="progress-legend">
              <span>
                <span className="progress-swatch progress-swatch--owned" aria-hidden="true" />
                acquis
              </span>
              <span>
                <span className="progress-swatch progress-swatch--gained" aria-hidden="true" />
                gagné au dernier test
              </span>
            </div>
            <p className="progress-next">
              <IconPlan size={18} />
              {`Prochain test : ${formatWeekdayDate(nextTestDate(results, now))}`}
            </p>
          </>
        ) : (
          <>
            <p className="progress-empty">Fais le test de départ pour voir tes niveaux.</p>
            <Button onClick={() => navigate('/test')}>Faire le test</Button>
          </>
        )}
      </Card>
    </div>
  )
}
