import { beforeAll, describe, expect, it } from 'vitest'

let rute
beforeAll(async () => {
  // Router membaca location dan mendengar hashchange saat dimuat; cukup tiruan kecil di Node.
  globalThis.location = { hash: '#/', pathname: '/', search: '' }
  globalThis.history = { replaceState: () => {} }
  globalThis.window = { addEventListener: () => {}, scrollTo: () => {} }
  rute = await import('../../src/rute.js')
})

describe('Router: sedikit layar untuk HP', () => {
  it('jalur lama dari pesan pengingat diarahkan ke jalur baru', () => {
    expect(rute.arahkan('/buku')).toBe('/koreksi')
    expect(rute.arahkan('/ustadz/antrean')).toBe('/')
    expect(rute.arahkan('/admin/pesan')).toBe('/')
    expect(rute.arahkan('/ustadz/penugasan')).toBe('/kelas/pekan')
    expect(rute.arahkan('/admin/peserta')).toBe('/kelas/orang')
    expect(rute.arahkan('/admin/matn')).toBe('/kelas/matn')
    expect(rute.arahkan('/admin/matn/h1')).toBe('/kelas/matn/h1')
    expect(rute.arahkan('/pengaturan')).toBe('/akun')
    expect(rute.arahkan('/uji')).toBe('/akun')
    for (const tetap of ['/setor', '/latihan', '/koreksi/k1', '/ustadz/koreksi/k1', '/']) expect(rute.arahkan(tetap)).toBe(tetap)
  })
  it('kerja fokus dibuka sebagai lembar layar penuh dengan induk yang benar', () => {
    expect(rute.lembar('/setor').induk).toBe('/')
    expect(rute.lembar('/latihan').induk).toBe('/')
    expect(rute.lembar('/koreksi/k1').induk).toBe('/koreksi')
    expect(rute.lembar('/ustadz/koreksi/k1').induk).toBe('/')
    expect(rute.lembar('/kelas/matn/h1').induk).toBe('/kelas/matn')
    expect(rute.lembar('/koreksi')).toEqual({ judul: 'Buku koreksi', induk: '/' })
    for (const k of ['/kelas', '/kelas/pekan', '/kelas/orang', '/kelas/matn', '/kelas/laporan']) expect(rute.lembar(k)).toEqual({ judul: 'Kelola kelas', induk: '/' })
  })
  it('layar utama bukan lembar; jalur fitur lama Nafahat jatuh ke layar utama', () => {
    for (const j of ['/', '/kata', '/sirah', '/tilawah']) expect(rute.lembar(j)).toBeNull()
  })
  it('segmen Kelola kelas menurut peran', () => {
    expect(rute.segmenKelas(['ustadz']).map((s) => s.k)).toEqual(['pekan', 'matn'])
    expect(rute.segmenKelas(['admin']).map((s) => s.k)).toEqual(['pekan', 'orang', 'matn', 'laporan'])
  })
})
