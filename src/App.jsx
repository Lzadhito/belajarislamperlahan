import { Match, onSettled, Show, Switch } from 'solid-js'
import { galatMasuk, mulaiSesi, saya, siap } from './api.js'
import { bagianJalur, jalur, lembar, pergi } from './rute.js'
import { bisaTampilMurid, setTampilMurid, tampilMurid } from './lib/tampilan.js'
import { t } from './bahasa/index.js'
import Akun from './layar/Akun.jsx'
import BukuKoreksi from './layar/BukuKoreksi.jsx'
import CekBacaan from './layar/CekBacaan.jsx'
import HariIni from './layar/HariIni.jsx'
import Kelas from './layar/Kelas.jsx'
import KoreksiHasil from './layar/KoreksiHasil.jsx'
import KoreksiUstadz from './layar/KoreksiUstadz.jsx'
import Latihan from './layar/Latihan.jsx'
import Masuk from './layar/Masuk.jsx'
import PeriksaMatn from './layar/PeriksaMatn.jsx'
import Setor from './layar/Setor.jsx'

/** Admin yang juga murid bisa beralih tampilan; kembali ke layar utama karena isinya bisa berubah. */
function PilihTampilan() {
  const pilih = (murid) => { setTampilMurid(murid); pergi('/') }
  return (
    <div class="join shrink-0" role="group" aria-label={t('Tampilan')}>
      <button class={`btn btn-xs join-item ${tampilMurid() ? '' : 'btn-ghost border border-white/55'}`} aria-pressed={tampilMurid()} onClick={() => pilih(true)}>{t('Murid')}</button>
      <button class={`btn btn-xs join-item ${tampilMurid() ? 'btn-ghost border border-white/55' : ''}`} aria-pressed={!tampilMurid()} onClick={() => pilih(false)}>{t('Admin')}</button>
    </div>
  )
}

/** Lembar layar penuh: judul + tombol tutup di atas. */
function Lembar(props) {
  return (
    <div class="lembar kertas mx-auto min-h-dvh max-w-xl">
      <header class="kepala-lembar sticky top-0 z-30 flex items-center gap-2 di-biru bg-secondary px-2">
        <button class="btn btn-ghost btn-circle" aria-label={t('Tutup')} onClick={() => pergi(props.info.induk)}>✕</button>
        <h1 class="font-semibold">{props.info.judul}</h1>
      </header>
      <main class="p-3">{props.children}</main>
    </div>
  )
}

export default function App() {
  onSettled(() => { mulaiSesi() })
  return (
    <Show when={siap()} fallback={<div class="p-8 text-center"><span class="loading loading-dots" /></div>}>
      <Show when={saya()} fallback={<Masuk galat={galatMasuk()} />}>
        {(orang) => (
          <Show when={lembar(jalur())} fallback={
            <div class="mx-auto flex min-h-dvh max-w-xl flex-col pt-[max(.75rem,env(safe-area-inset-top))]">
              <header class="di-biru mb-3 flex items-center justify-between gap-2 px-4">
                <h1 class="flex shrink-0 items-center gap-2"><img src="/ikon.svg" alt="" class="size-9" /><img src="/nama.svg" alt="Belajar Islam Perlahan" class="h-8 brightness-0 invert" /></h1>
                <div class="flex min-w-0 items-center gap-2">
                  <Show when={bisaTampilMurid(orang())}><PilihTampilan /></Show>
                  <button class="btn btn-sm btn-ghost min-w-0 shrink rounded-full border border-white/55" onClick={() => pergi('/akun')} aria-label={t('Akun dan pengaturan')}><span class="truncate">{orang().nama}</span> ⚙︎</button>
                </div>
              </header>
              <main class="kertas surat flex-1 p-4 pb-[max(2rem,env(safe-area-inset-bottom))]"><HariIni /></main>
            </div>
          }>{(info) => (
            <Lembar info={info()}>
              <Switch>
                <Match when={jalur() === '/setor'}><Setor /></Match>
                <Match when={bagianJalur()[0] === 'cek'}><CekBacaan id={bagianJalur()[1]} /></Match>
                <Match when={jalur() === '/latihan'}><Latihan /></Match>
                <Match when={jalur() === '/akun'}><Akun /></Match>
                <Match when={jalur() === '/koreksi'}><BukuKoreksi /></Match>
                <Match when={bagianJalur()[0] === 'koreksi'}><KoreksiHasil id={bagianJalur()[1]} /></Match>
                <Match when={bagianJalur()[0] === 'ustadz'}><KoreksiUstadz id={bagianJalur()[2]} /></Match>
                <Match when={bagianJalur()[0] === 'kelas' && bagianJalur()[2]}><PeriksaMatn id={bagianJalur()[2]} /></Match>
                <Match when={bagianJalur()[0] === 'kelas'}><Kelas segmen={bagianJalur()[1]} /></Match>
              </Switch>
            </Lembar>
          )}</Show>
        )}
      </Show>
    </Show>
  )
}
