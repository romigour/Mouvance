import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/inter/latin-700.css'
import '@fontsource/space-grotesk/latin-500.css'
import '@fontsource/space-grotesk/latin-600.css'
import '@fontsource/space-grotesk/latin-700.css'
import './theme/tokens.css'
import './theme/base.css'
import App from './app/App.tsx'
import { RepositoriesProvider } from './app/data.tsx'
import { createDexieRepositories } from './storage/repositories'
import { requestPersistentStorage } from './storage/persist'

void requestPersistentStorage()

const repos = createDexieRepositories()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RepositoriesProvider repos={repos}>
      <App />
    </RepositoriesProvider>
  </StrictMode>,
)
