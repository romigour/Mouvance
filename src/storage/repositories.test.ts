import { MouvanceDB } from './db'
import { describeRepositories } from './repositories.contract'
import { createDexieRepositories } from './repositories'

let db: MouvanceDB

describeRepositories(
  'Dexie',
  () => {
    db = new MouvanceDB()
    return createDexieRepositories(db)
  },
  () => db.delete(),
)
