import { Capacitor } from '@capacitor/core'
import { SpeechRecognition } from '@capacitor-community/speech-recognition'

/**
 * Reconocimiento de voz para el juego "Say it!".
 *  - App de Android: reconocedor nativo del teléfono (plugin).
 *  - Navegador: Web Speech API (Chrome).
 * Nunca se graba ni se guarda el audio: solo usamos el texto reconocido.
 */

export type ListenResult =
  | { status: 'heard'; transcripts: string[] }
  | { status: 'nothing' }
  | { status: 'unavailable' }
  | { status: 'denied' }

const LANG = 'en-US'
const WEB_TIMEOUT_MS = 6000

interface WebRecognition {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  continuous: boolean
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}

function webRecognitionCtor(): (new () => WebRecognition) | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as Record<string, unknown>
  return ((w.SpeechRecognition ?? w.webkitSpeechRecognition) as new () => WebRecognition) ?? null
}

export async function canListen(): Promise<boolean> {
  if (Capacitor.isNativePlatform()) {
    try {
      return (await SpeechRecognition.available()).available
    } catch {
      return false
    }
  }
  return webRecognitionCtor() !== null
}

async function listenNative(): Promise<ListenResult> {
  try {
    let perm = await SpeechRecognition.checkPermissions()
    if (perm.speechRecognition !== 'granted') perm = await SpeechRecognition.requestPermissions()
    if (perm.speechRecognition !== 'granted') return { status: 'denied' }
    const { matches } = await SpeechRecognition.start({
      language: LANG,
      maxResults: 5,
      partialResults: false,
      popup: false,
    })
    return matches && matches.length > 0 ? { status: 'heard', transcripts: matches } : { status: 'nothing' }
  } catch {
    // El reconocedor de Android lanza error cuando no escucha nada.
    return { status: 'nothing' }
  }
}

let activeWeb: WebRecognition | null = null

function listenWeb(): Promise<ListenResult> {
  const Ctor = webRecognitionCtor()
  if (!Ctor) return Promise.resolve({ status: 'unavailable' })
  return new Promise((resolve) => {
    const rec = new Ctor()
    activeWeb = rec
    rec.lang = LANG
    rec.interimResults = false
    rec.continuous = false
    rec.maxAlternatives = 5
    let settled = false
    const finish = (result: ListenResult) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      activeWeb = null
      resolve(result)
    }
    const timer = setTimeout(() => {
      rec.stop()
      finish({ status: 'nothing' })
    }, WEB_TIMEOUT_MS)
    rec.onresult = (e) => {
      const first = e.results[0]
      const transcripts = Array.from({ length: first?.length ?? 0 }, (_, i) => first[i].transcript)
      finish(transcripts.length ? { status: 'heard', transcripts } : { status: 'nothing' })
    }
    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') finish({ status: 'denied' })
      else finish({ status: 'nothing' })
    }
    rec.onend = () => finish({ status: 'nothing' })
    try {
      rec.start()
    } catch {
      finish({ status: 'unavailable' })
    }
  })
}

/** Escucha una frase corta y devuelve las posibles transcripciones. */
export async function listenOnce(): Promise<ListenResult> {
  if (Capacitor.isNativePlatform()) return listenNative()
  return listenWeb()
}

export function stopListening(): void {
  if (Capacitor.isNativePlatform()) void SpeechRecognition.stop().catch(() => {})
  else activeWeb?.abort()
}
