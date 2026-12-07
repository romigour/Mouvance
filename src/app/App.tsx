import { HashRouter, Route, Routes } from 'react-router'
import GalleryPage from './GalleryPage'
import HomePlaceholder from './HomePlaceholder'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<HomePlaceholder />} />
        <Route path="/galerie" element={<GalleryPage />} />
      </Routes>
    </HashRouter>
  )
}
