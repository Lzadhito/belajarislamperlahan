import { createSignal, For, onSettled, Show } from 'solid-js'
import { api, saya } from '../api.js'
import { arahkan, pergi } from '../rute.js'
import { tampilLokal } from '../lib/waktu.js'
import { bisaTampilMurid, peranTampil, setTampilMurid, tampilMurid } from '../lib/tampilan.js'
import { Fajar, GambarUbin } from '../komponen/Gambar.jsx'
import Ikon from '../komponen/Ikon.jsx'
import Antrean from './Antrean.jsx'
import { KotakPesan } from './AdminPesan.jsx'
import { t, tj } from '../bahasa/index.js'

// Kartu tindakan yang menunjuk ke bagian di layar ini sendiri: gulir ke sana, jangan pindah layar.
const JANGKAR = { antrean: 'antrean', persetujuan: 'persetujuan' }
const UBIN = { latihan: ['bg-ubin-biru', 'latihan'], koreksi: ['bg-ubin-merah', 'buku'] }

/** Ubin berwarna: pintu ke satu bagian aplikasi. */
function Ubin(props) {
  return (
    <button class={`ubin ${props.warna}`} onClick={() => props.onBuka()}>
      <b class="text-[1.0625rem] leading-tight">{props.judul}</b>
      <span class="text-sm">{props.teks}</span>
      <GambarUbin jenis={props.gambar} />
    </button>
  )
}

/** Admin yang juga murid bisa beralih tampilan; isinya langsung menyesuaikan. */
function PilihTampilan() {
  const kelas = (aktif) => `btn btn-xs join-item ${aktif ? 'btn-primary' : 'bg-white'}`
  return (
    <div class="join shrink-0" role="group" aria-label={t('Tampilan')}>
      <button class={kelas(tampilMurid())} aria-pressed={tampilMurid()} onClick={() => setTampilMurid(true)}>{t('Murid')}</button>
      <button class={kelas(!tampilMurid())} aria-pressed={!tampilMurid()} onClick={() => setTampilMurid(false)}>{t('Admin')}</button>
    </div>
  )
}

/**
 * Layar utama: semua urusan setoran matn dalam satu layar.
 * Satu tindakan terpenting di bawah matahari terbit; lalu ubin tindakan lain, Buku koreksi, dan Kelola kelas;
 * di bawahnya antrean ustadz dan kotak pesan admin, langsung di layar ini.
 */
export default function HariIni() {
  const [tindakan, setTindakan] = createSignal(null)
  const [galat, setGalat] = createSignal(null)
  const peran = peranTampil
  const staf = () => peran().some((p) => p === 'ustadz' || p === 'admin')
  onSettled(() => { api('/api/beranda').then((d) => setTindakan(d.tindakan)).catch((e) => setGalat(e.message)) })
  function buka(x) {
    const j = arahkan(x.tautan)
    if (j === '/' && JANGKAR[x.jenis]) document.getElementById(JANGKAR[x.jenis])?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    else pergi(j)
  }
  return (
    <div>
      <div class="relative">
        <Fajar ringkas={staf()} kelas={staf() ? 'h-64' : 'h-[clamp(17rem,52dvh,30rem)]'} />
        <header class="absolute inset-x-0 top-0 flex items-start justify-between gap-3 px-6 pt-[max(1.25rem,env(safe-area-inset-top))]">
          <h1 class="sr-only">Belajar Islam Perlahan</h1>
          <p class="min-w-0 pt-1 leading-snug wrap-anywhere">{tj("Assalamu'alaikum, {nama}.", { nama: <><br /><b>{saya().nama}</b></> })}</p>
          <div class="flex shrink-0 items-center gap-2">
            <Show when={bisaTampilMurid(saya())}><PilihTampilan /></Show>
            <button class="btn btn-circle bg-white" onClick={() => pergi('/akun')} aria-label={t('Akun dan pengaturan')}><Ikon nama="atur" /></button>
          </div>
        </header>
      </div>
      <main class="space-y-6 px-6 pt-2">
        <Show when={galat()}><div role="alert" class="alert alert-error text-sm">{galat()}</div></Show>
        <Show when={tindakan()} fallback={<Show when={!galat()}><span class="loading loading-dots" /></Show>}>{(d) => (
          <>
            <Show when={d()[0]} fallback={<p class="text-xl font-bold leading-snug">{t('Tidak ada yang perlu dikerjakan sekarang. Barakallahu fiik.')}</p>}>{(x) => (
              <button class="block w-full cursor-pointer space-y-1 text-start" onClick={() => buka(x())}>
                <h2 class="text-[2rem] leading-tight">{t(x().judul)}</h2>
                <p class="opacity-80">{t(x().teks, x().isi)}</p>
                <Show when={x().batas}><p class="text-sm opacity-80">{t('Batas: {waktu}', { waktu: tampilLokal(x().batas, saya().zona) })}</p></Show>
                <span class={`btn btn-primary btn-lg mt-3 w-full ${x().jenis === 'setor' ? 'flex-row-reverse' : ''}`}>{x().jenis === 'setor' || x().jenis === 'latihan' ? t('Mulai') : t('Buka')} <Ikon nama={x().jenis === 'setor' ? 'mik' : 'panah'} /></span>
              </button>
            )}</Show>
            <div class="grid grid-cols-2 gap-3">
              <For each={d().slice(1)}>{(x) => (
                <Ubin warna={(UBIN[x.jenis] ?? ['bg-ubin-kuning'])[0]} gambar={(UBIN[x.jenis] ?? [0, 'periksa'])[1]} judul={t(x.judul)} teks={t(x.teks, x.isi)} onBuka={() => buka(x)} />
              )}</For>
              <Show when={peran().includes('peserta')}><Ubin warna="bg-ubin-merah" gambar="buku" judul={t('Buku koreksi')} teks={t('Semua koreksi dan kartu dari ustadz')} onBuka={() => pergi('/koreksi')} /></Show>
              <Show when={staf()}><Ubin warna="bg-ubin-hijau" gambar="kelas" judul={t('Kelola kelas')} teks={peran().includes('admin') ? t('Penugasan pekan, orang, matn, laporan') : t('Penugasan pekan dan matn')} onBuka={() => pergi('/kelas')} /></Show>
            </div>
          </>
        )}</Show>
        <Show when={peran().includes('ustadz')}><section id="antrean" class="scroll-mt-3"><Antrean /></section></Show>
        <Show when={peran().includes('admin')}><section id="pesan" class="scroll-mt-3"><KotakPesan /></section></Show>
      </main>
    </div>
  )
}
