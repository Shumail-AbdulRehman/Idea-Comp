import { readdir } from 'node:fs/promises'
import type { FeatureRegistration } from './host.js'

export async function discoverFeatures(directory: URL): Promise<FeatureRegistration[]> {
  const roots = await readdir(directory, { withFileTypes: true }).catch((error: NodeJS.ErrnoException) => {
    if (error.code === 'ENOENT') return []
    throw error
  })
  const descriptors: FeatureRegistration[] = []
  const extension = import.meta.url.endsWith('.ts') ? 'ts' : 'js'
  for (const root of roots.filter(entry => entry.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
    const base = new URL(root.name + '/', directory)
    if (!(await readdir(base)).includes('routes.' + extension)) continue
    const module = await import(new URL('routes.' + extension, base).href) as { feature: FeatureRegistration }
    if (!module.feature || !module.feature.path.startsWith('/') || typeof module.feature.register !== 'function') {
      throw new Error('Invalid route descriptor: ' + root.name)
    }
    if (descriptors.some(feature => feature.path === module.feature.path)) {
      throw new Error('Duplicate route descriptor: ' + module.feature.path)
    }
    descriptors.push(module.feature)
  }
  return descriptors
}
