// Router hash sederhana: #/jalur/bagian. Tautan masuk (#t=…) ditangani di api.js sebelum router jalan.
// Aplikasi hanya untuk HP dan hanya berisi kelas matn, jadi tidak ada tab bawah: satu layar utama (Hari ini).
// Sisanya lembar layar penuh yang dibuka dari sana: kerja fokus, arsip (Buku koreksi), dan pengelolaan (Kelola kelas).
import { createSignal } from 'solid-js'
import { t } from './bahasa/index.js'

/** Jalur lama (tautan di pesan pengingat yang sudah terkirim) diarahkan ke jalur baru. */
const ALIAS = [
  [/^\/buku$/, '/koreksi'],
  [/^\/ustadz\/antrean$/, '/'],
  [/^\/admin\/pesan$/, '/'],
  [/^\/ustadz\/penugasan$/, '/kelas/pekan'],
  [/^\/admin\/peserta$/, '/kelas/orang'],
  [/^\/admin\/matn$/, '/kelas/matn'],
  [/^\/admin\/matn\/(.+)$/, '/kelas/matn/$1'],
  [/^\/pengaturan$/, '/akun'],
  [/^\/uji$/, '/akun'],
]
export const arahkan = (j) => {
  for (const [re, ke] of ALIAS) if (re.test(j)) return j.replace(re, ke)
  return j
}

const baca = () => {
  const mentah = location.hash.replace(/^#/, '').split('?')[0] || '/'
  const baru = arahkan(mentah)
  if (baru !== mentah) history.replaceState(null, '', location.pathname + location.search + '#' + baru)
  return baru
}
export const [jalur, setJalur] = createSignal(baca())
window.addEventListener('hashchange', () => { setJalur(baca()); window.scrollTo(0, 0) })
export const pergi = (j) => { location.hash = '#' + arahkan(j) }
export const bagianJalur = () => jalur().split('/').filter(Boolean)

/** Lembar layar penuh: judul dan jalur induk (tujuan tombol ✕). Null bila jalur adalah layar utama. */
export function lembar(j) {
  const b = j.split('/').filter(Boolean)
  if (j === '/setor') return { judul: t('Setor bacaan'), induk: '/' }
  if (b[0] === 'cek' && b[1]) return { judul: t('Cek bacaanmu'), induk: '/setor' }
  if (j === '/latihan') return { judul: t('Latihan harian'), induk: '/' }
  if (j === '/akun') return { judul: t('Akun'), induk: '/' }
  if (j === '/koreksi') return { judul: t('Buku koreksi'), induk: '/' }
  if (b[0] === 'koreksi' && b[1]) return { judul: t('Hasil koreksi'), induk: '/koreksi' }
  if (b[0] === 'ustadz' && b[1] === 'koreksi' && b[2]) return { judul: t('Koreksi setoran'), induk: '/' }
  if (b[0] === 'kelas' && b[1] === 'matn' && b[2]) return { judul: t('Periksa matn'), induk: '/kelas/matn' }
  if (b[0] === 'kelas') return { judul: t('Kelola kelas'), induk: '/' }
  return null
}

/** Segmen di lembar Kelola kelas. */
export const segmenKelas = (peran) => {
  const admin = peran.includes('admin')
  return [
    { k: 'pekan', t: t('Pekan') },
    ...(admin ? [{ k: 'orang', t: t('Orang') }] : []),
    { k: 'matn', t: t('Matn') },
    ...(admin ? [{ k: 'laporan', t: t('Laporan') }] : []),
  ]
}
