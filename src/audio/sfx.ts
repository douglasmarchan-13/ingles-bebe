/**
 * Efectos de sonido sintetizados con Web Audio: no hay archivos que descargar
 * y funcionan sin internet. Volumen bajo a propósito (oídos pequeños).
 */

type Note = { freq: number; at: number; dur: number; type?: OscillatorType; gain?: number }

let ctx: AudioContext | null = null
let muted = false

export function setSfxMuted(value: boolean) {
  muted = value
}

function context(): AudioContext | null {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return null
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function play(notes: Note[]) {
  if (muted) return
  const ac = context()
  if (!ac) return
  const start = ac.currentTime + 0.01
  for (const n of notes) {
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    osc.type = n.type ?? 'sine'
    osc.frequency.value = n.freq
    const peak = n.gain ?? 0.12
    gain.gain.setValueAtTime(0, start + n.at)
    gain.gain.linearRampToValueAtTime(peak, start + n.at + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + n.at + n.dur)
    osc.connect(gain).connect(ac.destination)
    osc.start(start + n.at)
    osc.stop(start + n.at + n.dur + 0.05)
  }
}

/** Melodía de caja de música (para las canciones): una nota cada `step` segundos. */
export function melody(freqs: number[], step = 0.32): void {
  play(freqs.map((freq, i) => ({ freq, at: i * step, dur: step * 1.6, type: 'triangle', gain: 0.07 })))
}

export const sfx = {
  /** Toque suave en cualquier botón. */
  tap: () => play([{ freq: 660, at: 0, dur: 0.08, type: 'triangle', gain: 0.06 }]),
  /** Respuesta correcta: arpegio alegre. */
  correct: () =>
    play([
      { freq: 523, at: 0, dur: 0.15, type: 'triangle' },
      { freq: 659, at: 0.09, dur: 0.15, type: 'triangle' },
      { freq: 784, at: 0.18, dur: 0.3, type: 'triangle' },
    ]),
  /** "Casi": sonido amable, nunca un zumbido de error. */
  almost: () =>
    play([
      { freq: 392, at: 0, dur: 0.14, type: 'sine', gain: 0.08 },
      { freq: 349, at: 0.12, dur: 0.2, type: 'sine', gain: 0.08 },
    ]),
  /** Reventar un globo. */
  pop: () =>
    play([
      { freq: 900, at: 0, dur: 0.05, type: 'square', gain: 0.05 },
      { freq: 300, at: 0.02, dur: 0.08, type: 'triangle', gain: 0.08 },
    ]),
  /** Voltear una carta. */
  flip: () => play([{ freq: 520, at: 0, dur: 0.07, type: 'sine', gain: 0.07 }]),
  /** Lección terminada: fanfarria. */
  fanfare: () =>
    play([
      { freq: 523, at: 0, dur: 0.18, type: 'triangle' },
      { freq: 659, at: 0.16, dur: 0.18, type: 'triangle' },
      { freq: 784, at: 0.32, dur: 0.18, type: 'triangle' },
      { freq: 1047, at: 0.48, dur: 0.5, type: 'triangle', gain: 0.14 },
    ]),
  /** Aparece una estrella. */
  star: () =>
    play([
      { freq: 1175, at: 0, dur: 0.12, type: 'sine', gain: 0.08 },
      { freq: 1568, at: 0.08, dur: 0.25, type: 'sine', gain: 0.08 },
    ]),
}
