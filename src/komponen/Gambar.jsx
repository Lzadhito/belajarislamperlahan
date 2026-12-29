import { Match, Switch } from 'solid-js'

/** Matahari terbit di atas bukit. Tepi bawahnya putih supaya menyatu dengan isi layar. `props.ringkas`: matahari kecil untuk kepala layar yang pendek. */
export function Fajar(props) {
  return (
    <svg viewBox="0 0 390 480" preserveAspectRatio="xMidYMax slice" class={`w-full bg-secondary ${props.kelas ?? ''}`} aria-hidden="true">
      <circle cx={props.ringkas ? 268 : 262} cy={props.ringkas ? 318 : 262} r={props.ringkas ? 88 : 152} fill="#ffdd80" />
      <circle cx={props.ringkas ? 268 : 262} cy={props.ringkas ? 318 : 262} r={props.ringkas ? 60 : 108} fill="#ff7a2f" />
      <path fill="#ff9d5c" d="M-200 330C-120 380-60 366 0 312C70 250 150 262 220 312S340 372 390 330C440 290 520 300 600 340V480H-200z" />
      <path fill="#f4623a" d="M-200 400C-120 430-60 412 0 380C90 330 170 352 240 392S350 420 390 396C450 360 520 370 600 400V480H-200z" />
      <path fill="#fff" d="M-200 460C-100 500-60 520 0 470C80 400 190 396 280 436S370 462 390 456C450 430 520 440 600 470V490H-200z" />
    </svg>
  )
}

/** Gambar kecil di sudut ubin. `props.jenis`: latihan | buku | kelas | periksa. */
export function GambarUbin(props) {
  return (
    <svg viewBox="0 0 136 84" aria-hidden="true">
      <Switch>
        <Match when={props.jenis === 'latihan'}>
          <rect x="34" y="18" width="56" height="84" rx="12" fill="#2f7fd1" transform="rotate(-14 62 60)" />
          <rect x="62" y="12" width="56" height="90" rx="12" fill="#fff" transform="rotate(8 90 57)" />
          <rect x="77" y="27" width="34" height="8" rx="4" fill="#ffc83d" transform="rotate(8 94 31)" />
        </Match>
        <Match when={props.jenis === 'buku'}>
          <path fill="#fff" d="M66 26C50 12 28 10 8 14v80h58z" />
          <path fill="#ffe9ed" d="M66 26c16-14 38-16 58-12v80H66z" />
          <path fill="#d8344f" d="M92 11h18v38l-9-8-9 8z" />
        </Match>
        <Match when={props.jenis === 'kelas'}>
          <circle cx="40" cy="44" r="15" fill="#fff" /><path fill="#fff" d="M12 96c0-22 12-32 28-32s28 10 28 32z" />
          <circle cx="92" cy="34" r="18" fill="#1f7a4d" /><path fill="#1f7a4d" d="M58 100c0-28 14-42 34-42s34 14 34 42z" />
        </Match>
        <Match when={props.jenis === 'periksa'}>
          <rect x="44" y="10" width="68" height="92" rx="12" fill="#fff" />
          <path fill="none" stroke="#f4623a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" d="M62 46l12 13 22-26" />
        </Match>
      </Switch>
    </svg>
  )
}
