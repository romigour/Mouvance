import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useLoad, useRepos } from '../../app/data'
import { TEST_PROTOCOL } from '../../catalog/testProtocol'
import { computeLevels, computePriorities } from '../../domain/levels'
import { defaultPlan } from '../../domain/plan'
import type { TestAnswer, TestResult } from '../../domain/types'
import { keepScreenOn } from '../../session/wakeLock'
import { ProgressSegments } from '../../ui/ProgressSegments'
import { TopBar } from '../../ui/TopBar'
import { ChoiceStep } from './ChoiceStep'
import { TimedStep } from './TimedStep'
import './test.css'

const CONFIRM_TEXT = 'Arrêter le test ? Tes réponses ne seront pas gardées.'

/** Valeur de l'épreuve au dernier résultat : le côté le plus faible pour une épreuve bilatérale. */
function recordOf(last: TestResult | undefined, itemId: string): number | undefined {
  const answer = last?.answers.find((a) => a.itemId === itemId)
  if (!answer) return undefined
  if (answer.seconds !== undefined) return answer.seconds
  const sides = [answer.secondsLeft, answer.secondsRight].filter((s): s is number => s !== undefined)
  return sides.length > 0 ? Math.min(...sides) : undefined
}

function useScreenOn() {
  useEffect(() => {
    let mounted = true
    let release: (() => Promise<void>) | undefined
    void keepScreenOn().then((fn) => {
      if (mounted) release = fn
      else void fn()
    })
    return () => {
      mounted = false
      if (release) void release()
    }
  }, [])
}

export default function TestPage() {
  const repos = useRepos()
  const navigate = useNavigate()
  const history = useLoad((r) => r.testResults.list(), [])
  const [index, setIndex] = useState(0)
  const [side, setSide] = useState<'left' | 'right'>('left')
  const [answers, setAnswers] = useState<TestAnswer[]>([])
  const [leftSeconds, setLeftSeconds] = useState(0)
  const [saving, setSaving] = useState(false)
  const savingRef = useRef(false)
  useScreenOn()

  if (history.status === 'loading') return null
  const last = history.value[history.value.length - 1]
  const item = TEST_PROTOCOL[index]
  const total = TEST_PROTOCOL.length

  const close = () => {
    if (window.confirm(CONFIRM_TEXT)) navigate('/', { replace: true })
  }

  /** Au premier test, propose le plan par défaut ; un plan existant n'est jamais écrasé. */
  const createDefaultPlan = async (levels: TestResult['levels']) => {
    try {
      const [plan, profile] = await Promise.all([repos.plan.get(), repos.profile.get()])
      if (!plan && profile) await repos.plan.save(defaultPlan(computePriorities(levels, profile)))
    } catch (error) {
      // Le résultat est déjà enregistré : le plan manquant ne doit pas faire refaire le test.
      console.error('Création du plan par défaut impossible', error)
    }
  }

  const submit = async (answer: TestAnswer) => {
    if (savingRef.current) return
    const next = [...answers, answer]
    if (index < total - 1) {
      setAnswers(next)
      setSide('left')
      setIndex(index + 1)
      return
    }
    savingRef.current = true
    setSaving(true)
    try {
      const levels = computeLevels(next)
      await repos.testResults.add({ date: new Date().toISOString(), answers: next, levels })
      await createDefaultPlan(levels)
      navigate('/test/resultat', { replace: true })
    } catch (error) {
      console.error('Enregistrement du test impossible', error)
      savingRef.current = false
      setSaving(false)
    }
  }

  return (
    <div className="test">
      <TopBar
        title={last ? 'Nouveau test' : 'Test de départ'}
        onClose={close}
        right={<span className="test-count">{index + 1} / {total}</span>}
      />
      <div className="test-progress">
        <ProgressSegments total={total} current={index + 1} label={`Épreuve ${index + 1} sur ${total}`} />
      </div>
      {item.kind === 'choice' ? (
        <ChoiceStep
          key={item.id}
          item={item}
          busy={saving}
          onDone={(choice) => void submit({ itemId: item.id, choice })}
        />
      ) : (
        <TimedStep
          key={`${item.id}-${side}`}
          item={item}
          side={item.bilateral ? side : undefined}
          record={recordOf(last, item.id)}
          busy={saving}
          onDone={(seconds) => {
            if (!item.bilateral) void submit({ itemId: item.id, seconds })
            else if (side === 'left') {
              setLeftSeconds(seconds)
              setSide('right')
            } else void submit({ itemId: item.id, secondsLeft: leftSeconds, secondsRight: seconds })
          }}
        />
      )}
    </div>
  )
}
