import type { ReactNode } from 'react'
import { HashRouter, Route, Routes } from 'react-router'
import OnboardingPage from '../screens/onboarding/OnboardingPage'
import { Placeholder } from '../screens/Placeholder'
import ProfileEditPage from '../screens/profile/ProfileEditPage'
import ProfilePage from '../screens/profile/ProfilePage'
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
          <Route path="/" element={guarded("Aujourd'hui")} />
          <Route path="/plan" element={guarded('Plan')} />
          <Route path="/exercices" element={guarded('Exercices')} />
          <Route path="/progres" element={guarded('Progrès')} />
        </Route>
        <Route element={<PushedLayout />}>
          <Route path="/exercices/:id" element={guarded('Exercice')} />
          <Route path="/routine" element={guarded('Autre routine')} />
          <Route path="/seance" element={guarded('Séance')} />
          <Route path="/seance/fin" element={guarded('Fin de séance')} />
          <Route path="/profil" element={guard(<ProfilePage />)} />
          <Route path="/profil/:step" element={guard(<ProfileEditPage />)} />
          <Route path="/bienvenue" element={<OnboardingPage />} />
          <Route path="/test" element={guarded('Test')} />
          <Route path="/test/resultat" element={guarded('Résultat du test')} />
        </Route>
        <Route path="/galerie" element={<GalleryPage />} />
      </Routes>
    </HashRouter>
  )
}
