import { describe, expect, it } from 'vitest'
import { MANIFEST } from './manifest'

describe('MANIFEST', () => {
  it('est une application française servie sous /Mouvance/', () => {
    expect(MANIFEST.name).toBe('Mouvance')
    expect(MANIFEST.lang).toBe('fr')
    expect(MANIFEST.start_url).toBe('/Mouvance/')
    expect(MANIFEST.scope).toBe('/Mouvance/')
    expect(MANIFEST.display).toBe('standalone')
  })

  it('porte les couleurs validées', () => {
    expect(MANIFEST.theme_color).toBe('#1C5D8F')
    expect(MANIFEST.background_color).toBe('#F2F5F7')
  })

  it('déclare des icônes PNG 192 et 512, plus une 512 maskable', () => {
    const icons = MANIFEST.icons
    const has = (sizes: string, purpose?: string) =>
      icons.some(
        (i) => i.sizes === sizes && i.type === 'image/png' && i.purpose === purpose,
      )
    expect(has('192x192')).toBe(true)
    expect(has('512x512')).toBe(true)
    expect(has('512x512', 'maskable')).toBe(true)
  })
})
