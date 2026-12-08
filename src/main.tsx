import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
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
