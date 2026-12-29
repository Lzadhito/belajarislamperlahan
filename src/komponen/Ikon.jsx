import { For } from 'solid-js'

// Ikon garis 24×24 yang dipakai di kepala layar dan perekam.
const JALUR = {
  tutup: ['M6 6l12 12', 'M18 6L6 18'],
  atur: ['M4 7h10', 'M18 7h2', 'M4 17h2', 'M10 17h10', 'M14 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0', 'M6 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0'],
  mik: ['M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0z', 'M5 11a7 7 0 0 0 14 0', 'M12 18v3'],
  jeda: ['M9 6v12', 'M15 6v12'],
  panah: ['M5 12h14', 'M13 6l6 6-6 6'],
}

export default function Ikon(props) {
  return (
    <svg viewBox="0 0 24 24" class={props.kelas ?? 'size-5'} fill="none" stroke="currentColor" stroke-width={props.tebal ?? 2.25} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <For each={JALUR[props.nama]}>{(d) => <path d={d} />}</For>
    </svg>
  )
}
