import { createSignal, For, onSettled, Show } from 'solid-js'
import { api } from '../api.js'
import { mainkanSuara } from '../lib/audio.js'
import { jumlahTertunda, kirimTertunda, tambahJawaban } from '../lib/antreanLatihan.js'
import { KATEGORI_LABEL } from '../komponen/Kartu.jsx'
import { pergi } from '../rute.js'
import { t } from '../bahasa/index.js'

/** Sesi latihan harian: baca konteks, ingat bentuk benar, buka jawaban, nilai diri. */
export default function Latihan() {
  const [kartu, setKartu] = createSignal(null)
  const [no, setNo] = createSignal(0)
  const [buka, setBuka] = createSignal(false)
  const [bebas, setBebas] = createSignal(false)
  const [tertunda, setTertunda] = createSignal(jumlahTertunda())
  const [galat, setGalat] = createSignal(null)
  const [main, setMain] = createSignal(false)
  let berhenti = null
  const segarkan = () => setTertunda(jumlahTertunda())
  async function muat(mode) {
    setGalat(null); setNo(0); setBuka(false); setBebas(mode === 'bebas')
    try { await kirimTertunda(); segarkan(); setKartu((await api(mode === 'bebas' ? '/api/latihan/bebas' : '/api/latihan/sesi')).kartu) } catch (e) { setGalat(e.message) }
  }
  onSettled(() => {
    muat('sesi')
    const online = () => kirimTertunda().then(segarkan)
    window.addEventListener('online', online)
    return () => window.removeEventListener('online', online)
  })
  const k = () => kartu()?.[no()]
  async function jawab(hasil) {
    if (!bebas()) { tambahJawaban(k().id, hasil); segarkan(); kirimTertunda().then(segarkan) }
    berhenti?.(); setMain(false)
    setBuka(false); setNo(no() + 1)
  }
  async function putar() {
    if (main()) { berhenti?.(); setMain(false); return }
    try { setMain(true); berhenti = await mainkanSuara(k().suara_id) } catch (e) { setMain(false); setGalat(e.message) }
  }
  return (
    <div class="space-y-3">
      <Show when={tertunda() > 0}><p class="text-xs opacity-70">{t('{n} jawaban menunggu jaringan; akan terkirim otomatis.', { n: tertunda() })}</p></Show>
      <Show when={galat()}><div role="alert" class="alert alert-error text-sm">{galat()}</div></Show>
      <Show when={kartu()} fallback={<span class="loading loading-dots" />}>{(daftar) => (
        <Show when={k()} fallback={
          <div class="card bg-white"><div class="card-body gap-3 p-6">
            <h3 class="text-2xl">{daftar().length ? t('Latihan selesai. Barakallahu fiik.') : t('Belum ada kartu untuk dilatih hari ini.')}</h3>
            <p class="text-sm">{bebas() ? t('Ulangan bebas tidak mengubah jadwalmu.') : t('Jadwal ulang sudah diatur sesuai jawabanmu.')}</p>
            <div class="flex gap-2"><button class="btn btn-sm" onClick={() => muat('bebas')}>{t('Ulangan bebas')}</button><button class="btn btn-sm btn-ghost" onClick={() => pergi('/')}>{t('Selesai')}</button></div>
          </div></div>
        }>
          <div class="space-y-4 pb-28">
            <div class="flex gap-1" role="progressbar" aria-valuemin="0" aria-valuemax={daftar().length} aria-valuenow={no()} aria-label={t('Latihan harian')}>
              <For each={daftar()}>{(_, i) => <span class={`h-2 min-w-0 flex-1 rounded-full ${i() <= no() ? 'bg-primary' : 'bg-white'}`} />}</For>
            </div>
            <p class="text-sm">{t('Kartu {no} dari {total}', { no: no() + 1, total: daftar().length })}{bebas() ? t(' · ulangan bebas') : ''}</p>
            <div class="card bg-white"><div class="card-body gap-4 p-5">
              <p class="arab text-center text-[0.9em]" lang="ar">
                <For each={k().konteks.gundul}>{(g, i) => <span class={k().konteks.idx.includes(i()) ? 'text-sorot underline decoration-2 underline-offset-[.45em]' : 'opacity-75'}>{g}{' '}</span>}</For>
              </p>
              <Show when={buka()} fallback={<p class="text-center">{t('Bacakan bentuk yang benar untuk kata bergaris, lalu buka jawaban.')}</p>}>
                <p class="arab rounded-box bg-secondary px-3 py-1 text-center !leading-[2]" style={{ 'font-size': 'calc(var(--ukuran-arab) * 1.75)' }} lang="ar">{k().bentuk.map((b) => b ?? '…').join(' ')}</p>
                <div class="flex flex-wrap items-center justify-center gap-2 text-sm">
                  <Show when={k().kategori}><span class="badge">{KATEGORI_LABEL[k().kategori]}</span></Show>
                  <Show when={k().rujukan}><span>{t('Rujukan: {rujukan}', { rujukan: k().rujukan })}</span></Show>
                </div>
                <Show when={k().teks}><p class="text-center">{k().teks}</p></Show>
                <Show when={k().suara_id}><button class={`btn self-center ${main() ? 'btn-active' : ''}`} onClick={putar}>{t('▶ Penjelasan ustadz')}</button></Show>
              </Show>
            </div></div>
            <div class="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-xl px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              <Show when={buka()} fallback={<button class="btn btn-primary btn-lg w-full" onClick={() => setBuka(true)}>{t('Buka jawaban')}</button>}>
                <div class="grid grid-cols-2 gap-3">
                  <button class="btn btn-lg bg-white" onClick={() => jawab('lupa')}>{t('Lupa')}</button>
                  <button class="btn btn-primary btn-lg" onClick={() => jawab('ingat')}>{t('Ingat')}</button>
                </div>
              </Show>
            </div>
          </div>
        </Show>
      )}</Show>
    </div>
  )
}
