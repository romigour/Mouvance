import type { ReactNode } from 'react'
import { HashRouter, Route, Routes } from 'react-router'
import ExercisesPage from '../screens/exercises/ExercisesPage'
import ExerciseSheetPage from '../screens/exercises/ExerciseSheetPage'
import OnboardingPage from '../screens/onboarding/OnboardingPage'
import PlanPage from '../screens/plan/PlanPage'
import { Placeholder } from '../screens/Placeholder'
import ProfileEditPage from '../screens/profile/ProfileEditPage'
import ProfilePage from '../screens/profile/ProfilePage'
import OtherRoutinePage from '../screens/routine/OtherRoutinePage'
import SessionEndPage from '../screens/session/SessionEndPage'
import SessionPage from '../screens/session/SessionPage'
import TodayPage from '../screens/today/TodayPage'
import TestPage from '../screens/test/TestPage'
import TestResultPage from '../screens/test/TestResultPage'
import GalleryPage from './GalleryPage'
import { PushedLayout, TabLayout } from './Layout'
import { RequireProfile } from './RequireProfile'

function guard(page: ReactNode) {
  return <RequireProfile>{page}</RequireProfile>
}

function guarded(title: string) {
  return guard(<Placeholder title={title} />)
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<TabLayout />}>
          <Route path="/" element={guard(<TodayPage />)} />
          <Route path="/plan" element={guard(<PlanPage />)} />
          <Route path="/exercices" element={guard(<ExercisesPage />)} />
          <Route path="/progres" element={guarded('Progrès')} />
        </Route>
        <Route element={<PushedLayout />}>
          <Route path="/exercices/:id" element={guard(<ExerciseSheetPage />)} />
          <Route path="/routine" element={guard(<OtherRoutinePage />)} />
          <Route path="/seance" element={guard(<SessionPage />)} />
          <Route path="/seance/fin" element={guard(<SessionEndPage />)} />
          <Route path="/profil" element={guard(<ProfilePage />)} />
          <Route path="/profil/:step" element={guard(<ProfileEditPage />)} />
          <Route path="/bienvenue" element={<OnboardingPage />} />
          <Route path="/test" element={guard(<TestPage />)} />
          <Route path="/test/resultat" element={guard(<TestResultPage />)} />
        </Route>
        <Route path="/galerie" element={<GalleryPage />} />
      </Routes>
    </HashRouter>
  )
}
