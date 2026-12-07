import { CATALOG } from '../catalog'
import { AXIS_LABELS, EQUIPMENT_LABELS, KIND_LABELS, ZONE_LABELS, ZONES } from '../domain/zones'
import type { Ambiance, Exercise, ExerciseType, Zone } from '../domain/types'
import './gallery.css'
import { Figure } from '../figure/Figure'
import { TEST_PROTOCOL } from '../catalog/testProtocol'

const TYPES: ExerciseType[] = ['mobility', 'core', 'balance', 'breathing']
const AMBIANCE_LABELS: Record<Ambiance, string> = { morning: 'Matin', evening: 'Soir' }

function ExerciseCard({ exercise: e }: { exercise: Exercise }) {
  const zones = e.zones.map((z) => ZONE_LABELS[z]).join(', ') || AXIS_LABELS[e.type as 'core' | 'balance' | 'breathing']
  const equipment = e.equipment.map((q) => EQUIPMENT_LABELS[q]).join(', ') || 'aucun'
  return (
    <article style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12, marginBottom: 16 }}>
      <h4>{e.name}</h4>
      <p>
        <code>{e.id}</code> · niveau {e.level} · {zones} · matériel : {equipment} ·{' '}
        {e.ambiances.map((a) => AMBIANCE_LABELS[a]).join(', ')}
      </p>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <Figure spec={e.figure} mode="animated" label={e.name} className="gallery-figure" />
        <Figure spec={e.figure} mode="steps" label={`${e.name}, positions`} className="gallery-figure gallery-figure-steps" />
      </div>
      <ul>
        {e.cues.map((c) => <li key={c}>{c}</li>)}
      </ul>
    </article>
  )
}

function TestVignettes() {
  return (
    <section>
      <h2>Vignettes du test</h2>
      {TEST_PROTOCOL.map((item) => (
        <article key={item.id} style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12, marginBottom: 16 }}>
          <h4>{item.name}</h4>
          <p>
            <code>{item.id}</code> · {item.instruction}
          </p>
          {item.kind === 'choice' ? (
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {item.options.map((o, i) => (
                <figure key={o.label} style={{ margin: 0, textAlign: 'center' }}>
                  <Figure spec={o.figure} mode="still" label={`${item.name}, niveau ${i + 1}`} className="gallery-vignette" />
                  <figcaption>{i + 1}. {o.label}</figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <div>
              <Figure spec={item.figure} mode="still" label={item.name} className="gallery-vignette" />
              <p>
                Seuils : {item.thresholdsSec.join(' / ')} s{item.bilateral ? ' · chaque côté, on retient le plus faible' : ''}
              </p>
            </div>
          )}
        </article>
      ))}
    </section>
  )
}

export default function GalleryPage() {
  return (
    <main style={{ padding: 16, maxWidth: 900, margin: '0 auto' }}>
      <h1>Galerie des exercices</h1>
      {TYPES.map((type) => {
        const ofType = CATALOG.filter((e) => e.type === type)
        if (ofType.length === 0) return null
        const groups: { key: string; title: string; items: Exercise[] }[] =
          type === 'mobility'
            ? ZONES.map((z: Zone) => ({
                key: z,
                title: ZONE_LABELS[z],
                items: ofType.filter((e) => e.zones[0] === z),
              }))
            : [{ key: type, title: '', items: ofType }]
        return (
          <section key={type}>
            <h2>{KIND_LABELS[type]}</h2>
            {groups.filter((g) => g.items.length > 0).map((g) => (
              <div key={g.key}>
                {g.title && <h3>{g.title}</h3>}
                {g.items.map((e) => <ExerciseCard key={e.id} exercise={e} />)}
              </div>
            ))}
          </section>
        )
      })}
      <TestVignettes />
    </main>
  )
}
