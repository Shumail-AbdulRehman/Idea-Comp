// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync('apps/web/src/shared/styles/tokens.css', 'utf8')
const designSystem = readFileSync('specs/ui-redesign/DESIGN-SYSTEM.md', 'utf8')
const paletteBlock = /\/\* Palette \*\/\s*:root\s*\{([^}]*)\}/

function declaredTokens(source: string) {
  return [...source.matchAll(/^\s*(--[\w-]+)\s*:/gm)].map(([, name]) => name)
}

describe('design tokens', () => {
  it('declares every documented token', () => {
    const documented = new Set([...designSystem.matchAll(/`(--[\w-]+)`/g)].map(([, name]) => name))
    const declared = declaredTokens(css)

    expect(documented.size).toBeGreaterThan(0)
    expect([...documented].filter((name) => !declared.includes(name))).toEqual([])
  })

  it('keeps raw colors within the documented palette', () => {
    const documented = [...designSystem.matchAll(/\|\s*`(--[\w-]+)`\s*\|\s*(#[\da-f]{6})\s*\|/gi)]
    const palette = paletteBlock.exec(css)?.[1] ?? ''
    const actual = [...palette.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)]

    expect(documented.length).toBeGreaterThan(0)
    expect(actual.map(([, name, value]) => [name, value?.toLowerCase()]).sort()).toEqual(
      documented.map(([, name, value]) => [name, value?.toLowerCase()]).sort(),
    )

    const rest = css.replace(paletteBlock, '').replace(/\/\*[\s\S]*?\*\//g, '')
    expect(rest).not.toMatch(/#[\da-f]{3,8}\b|(?<![\w-])(?:rgba?|hsla?|hwb|(?:ok)?lab|(?:ok)?lch|color|device-cmyk)\(/i)

    const unquotedValues = rest.replace(/--[\w-]+|"[^"]*"|'[^']*'/g, '')
    const words = new Set(unquotedValues.match(/\b[a-z][\w-]*\b/gi))
    const style = document.createElement('span').style
    const eligible = [...words].filter((word) => !/^(?:transparent|currentcolor)$/i.test(word))
    const namedColors = eligible.filter((word) => {
      style.color = ''
      style.color = word
      return style.color !== ''
    })

    expect(namedColors).toEqual([])
  })
})
