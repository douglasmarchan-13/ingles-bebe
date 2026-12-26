import { describe, expect, it } from 'vitest'
import { AVATARS, birthYearOptions, PICTURE_ICONS, validateNickname } from './catalog.ts'

describe('catálogo de perfiles', () => {
  it('valida el apodo', () => {
    expect(validateNickname('Mateo')).toBeNull()
    expect(validateNickname('   ')).not.toBeNull()
    expect(validateNickname('x'.repeat(21))).not.toBeNull()
  })

  it('ofrece años para niños de 2 a 9 años', () => {
    expect(birthYearOptions(new Date('2026-06-01'))).toEqual([2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017])
  })

  it('usa ids compatibles con la base de datos', () => {
    for (const a of AVATARS) expect(a).toMatch(/^[a-z0-9_-]{1,30}$/)
    for (const p of PICTURE_ICONS) expect(p.id).toMatch(/^[a-z]{2,12}$/)
    expect(new Set(PICTURE_ICONS.map((p) => p.id)).size).toBe(PICTURE_ICONS.length)
  })
})
