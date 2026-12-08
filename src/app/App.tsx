import { HashRouter, Route, Routes } from 'react-router'
import { Placeholder } from '../screens/Placeholder'
import GalleryPage from './GalleryPage'
import { PushedLayout, TabLayout } from './Layout'
import { RequireProfile } from './RequireProfile'

function guarded(title: string) {
  return (
    <RequireProfile>
      <Placeholder title={title} />
    </RequireProfile>
  )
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
          <Route path="/profil" element={guarded('Profil')} />
          <Route path="/profil/:step" element={guarded('Modifier le profil')} />
          <Route path="/bienvenue" element={<Placeholder title="Bienvenue" />} />
          <Route path="/test" element={guarded('Test')} />
          <Route path="/test/resultat" element={guarded('Résultat du test')} />
        </Route>
        <Route path="/galerie" element={<GalleryPage />} />
      </Routes>
    </HashRouter>
  )
}
