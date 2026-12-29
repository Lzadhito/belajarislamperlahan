import { Match, onSettled, Show, Switch } from 'solid-js'
import { galatMasuk, mulaiSesi, saya, siap } from './api.js'
import { bagianJalur, jalur, lembar, pergi } from './rute.js'
import { t } from './bahasa/index.js'
import Ikon from './komponen/Ikon.jsx'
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

/** Lembar layar penuh: judul + tombol tutup di atas. */
function Lembar(props) {
  return (
    <div class={`lembar mx-auto min-h-dvh max-w-xl ${jalur() === '/latihan' ? 'latar-latihan' : 'bg-base-100'}`}>
      <header class={`kepala-lembar sticky top-0 z-30 flex items-center gap-3 px-4 ${jalur() === '/latihan' ? '' : 'bg-base-100'}`}>
        <button class={`btn btn-circle ${jalur() === '/latihan' ? 'bg-white' : ''}`} aria-label={t('Tutup')} onClick={() => pergi(props.info.induk)}><Ikon nama="tutup" /></button>
        <h1 class="text-lg">{props.info.judul}</h1>
      </header>
      <main class="p-4">{props.children}</main>
    </div>
  )
}

export default function App() {
  onSettled(() => { mulaiSesi() })
  return (
    <Show when={siap()} fallback={<div class="p-8 text-center"><span class="loading loading-dots" /></div>}>
      <Show when={saya()} fallback={<Masuk galat={galatMasuk()} />}>
        {() => (
          <Show when={lembar(jalur())} fallback={
            <div class="mx-auto min-h-dvh max-w-xl pb-[max(2rem,env(safe-area-inset-bottom))]"><HariIni /></div>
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
