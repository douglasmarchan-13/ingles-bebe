import { Capacitor } from '@capacitor/core'
import { TextToSpeech } from '@capacitor-community/text-to-speech'

/**
 * Voz de la app, en orden de preferencia:
 *  1. MP3 pregrabado en src/assets/audio/<world>/<word>.mp3 (voz natural).
 *  2. Voz nativa de Android (plugin TextToSpeech) dentro de la app instalada.
 *  3. Voz del navegador (speechSynthesis) en desarrollo o en la web.
 *
 * Los MP3 se detectan solos: basta con agregar el archivo y volver a compilar.
 */

const RATE = 0.85 // un poco más lento para niños pequeños
const PITCH = 1.15 // tono alegre

const audioFiles = import.meta.glob<string>('../assets/audio/**/*.mp3', {
  eager: true,
  query: '?url',
  import: 'default',
})

const audioByKey = new Map(
  Object.entries(audioFiles).map(([path, url]) => [
    path.replace('../assets/audio/', '').replace(/\.mp3$/, ''),
    url,
  ]),
)

export function hasRecordedAudio(key: string): boolean {
  return audioByKey.has(key)
}

let currentAudio: HTMLAudioElement | null = null
let speechToken = 0

function playFile(url: string): Promise<void> {
  return new Promise((resolve) => {
    const audio = new Audio(url)
    currentAudio = audio
    audio.onended = () => resolve()
    audio.onerror = () => resolve()
    audio.play().catch(() => resolve())
  })
}

async function speakNative(text: string): Promise<void> {
  try {
    await TextToSpeech.speak({ text, lang: 'en-US', rate: RATE, pitch: PITCH, volume: 1 })
  } catch {
    // Sin motor de voz instalado: seguir sin sonido antes que bloquear el juego.
  }
}

function speakWeb(text: string): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return resolve()
    cancelWebSpeech()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-US'
    utterance.rate = RATE
    utterance.pitch = PITCH
    const voice = window.speechSynthesis.getVoices().find((v) => v.lang.startsWith('en-US'))
    if (voice) utterance.voice = voice
    // Algunos navegadores no disparan onend: tope de seguridad.
    const timer = setTimeout(resolve, 1500 + text.length * 120)
    const done = () => {
      clearTimeout(timer)
      resolve()
    }
    utterance.onend = done
    utterance.onerror = done
    window.speechSynthesis.speak(utterance)
  })
}

/**
 * Chrome en Android a veces descarta en silencio lo que se pide justo después
 * de un cancel(): solo cancelamos si de verdad hay algo sonando o en cola.
 */
function cancelWebSpeech(): void {
  const synth = window.speechSynthesis
  if (synth.speaking || synth.pending) synth.cancel()
}

/** Detiene cualquier voz en curso. */
export function stopSpeaking(): void {
  speechToken++
  currentAudio?.pause()
  currentAudio = null
  if (Capacitor.isNativePlatform()) void TextToSpeech.stop().catch(() => {})
  else if (typeof window !== 'undefined' && 'speechSynthesis' in window) cancelWebSpeech()
}

/**
 * Dice un texto. Si se da `audioKey` y existe el MP3, lo reproduce.
 * La promesa termina cuando acaba de hablar (o si otra voz la interrumpe).
 */
export async function say(text: string, audioKey?: string): Promise<void> {
  stopSpeaking()
  const token = speechToken
  const url = audioKey ? audioByKey.get(audioKey) : undefined
  if (url) return playFile(url)
  if (token !== speechToken) return
  if (Capacitor.isNativePlatform()) return speakNative(text)
  return speakWeb(text)
}
