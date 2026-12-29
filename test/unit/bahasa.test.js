import { afterEach, describe, expect, it, vi } from 'vitest'
import { berkasSumber, KAMUS_EN, periksa } from '../../scripts/cari-teks.mjs'
import { galat } from '../../worker/util.js'
import { isikan, pasangKamus, t, teksGalat, tj } from '../../src/bahasa/index.js'

const KAMUS = KAMUS_EN()
const lubang = (s) => [...new Set([...s.matchAll(/\{(\w+)/g)].map((m) => m[1]))].sort()

afterEach(() => pasangKamus({}))

describe('t dan tj', () => {
  it('tanpa kamus: teks Indonesia apa adanya, isinya disisipkan', () => {
    expect(t('Simpan')).toBe('Simpan')
    expect(t('{n} kata', { n: 3 })).toBe('3 kata')
    expect(isikan('{a} {b}', { a: 1 })).toBe('1 {b}')
  })
  it('dengan kamus: terjemahan, tunggal dan jamak', () => {
    pasangKamus({ '{n} kata': '{n} {n|word|words}' })
    expect([t('{n} kata', { n: 1 }), t('{n} kata', { n: 2 }), t('belum ada')]).toEqual(['1 word', '2 words', 'belum ada'])
  })
  it('tj menyisipkan elemen di tempatnya', () => {
    const el = {}
    expect(tj('Masuk sebagai {nama}.', { nama: el })).toEqual(['Masuk sebagai ', el, '.'])
  })
  it('galat server diterjemahkan dari polanya', async () => {
    const d = await galat(400, 'Maks {n} MB', { n: 5 }).json()
    expect(d.galat).toBe('Maks 5 MB')
    pasangKamus({ 'Maks {n} MB': 'Max {n} MB' })
    expect(teksGalat(d, 400)).toBe('Max 5 MB')
    expect(teksGalat(null, 500)).toBe('HTTP 500')
  })
})

describe('Bahasa bawaan', () => {
  const muat = async (tersimpan) => {
    vi.resetModules()
    vi.stubGlobal('document', {})
    vi.stubGlobal('localStorage', { getItem: () => tersimpan })
    const m = await import('../../src/bahasa/index.js')
    vi.unstubAllGlobals()
    return m.bahasa
  }
  it('di browser Inggris, kecuali sudah memilih Indonesia', async () => {
    expect([await muat(null), await muat('id'), await muat('en'), await muat('xx')]).toEqual(['en', 'id', 'en', 'en'])
  })
})

describe('Kamus Inggris lengkap', () => {
  const hasil = [...berkasSumber('src'), ...berkasSumber('worker')].map(periksa)
  it('tidak ada teks tampilan yang belum lewat t()', () => expect(hasil.flatMap((h) => h.lolos)).toEqual([]))
  it('semua teks di kode ada di kamus', () => expect(hasil.flatMap((h) => h.kunci).filter((k) => !(k.teks in KAMUS))).toEqual([]))
  it('ﷺ tidak hilang di terjemahan', () => {
    const n = (x) => x.split('ﷺ').length - 1
    expect(Object.entries(KAMUS).filter(([k, v]) => n(v) < n(k)).map(([, v]) => v)).toEqual([])
  })
  it('sisipan {nama} sama dengan aslinya, dan tidak ada terjemahan kosong', () => {
    const beda = Object.entries(KAMUS).filter(([k, v]) => !v.trim() || lubang(k).join() !== lubang(v).join())
    expect(beda.map(([k]) => k)).toEqual([])
  })
})
