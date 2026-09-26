import path from "node:path"
import { fileURLToPath } from "node:url"
import { createCatalogStore } from "../lib/catalog-store.mjs"

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const repoRoot = path.resolve(appRoot, "..", "..")
const store = await createCatalogStore({ repoRoot, appRoot })

console.log(JSON.stringify({
  schema: "aibrain-frontend-atlas/v1",
  catalogItems: store.meta.itemCount,
  sources: store.meta.sourceCount,
  contracts: store.meta.contractCount,
  implementedExamples: store.meta.implementedCount,
  revision: store.revision.slice(0, 12),
}, null, 2))
