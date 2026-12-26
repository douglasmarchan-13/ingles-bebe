/**
 * Voz de la app.
 *
 * Plan: cada palabra tendrá un MP3 pregrabado con voz natural (public/audio).
 * Mientras esos archivos no existan, usamos la voz del sistema como respaldo,
 * para poder probar el flujo desde ya.
 */

let currentAudio: HTMLAudioElement | null = null

function speakWithSystemVoice(text: string): Promise<void> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) return resolve()
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-US'
    utterance.rate = 0.85 // un poco más lento para niños pequeños
    utterance.pitch = 1.2 // tono alegre
    utterance.onend = () => resolve()
    utterance.onerror = () => resolve()
    window.speechSynthesis.speak(utterance)
  })
}

/** Reproduce el audio pregrabado; si falla, lo dice con la voz del sistema. */
export async function say(text: string, audioSrc?: string): Promise<void> {
  currentAudio?.pause()
  if (audioSrc) {
    try {
      currentAudio = new Audio(audioSrc)
      await currentAudio.play()
      await new Promise<void>((resolve) => {
        currentAudio!.onended = () => resolve()
        currentAudio!.onerror = () => resolve()
      })
      return
    } catch {
      // Archivo inexistente o el navegador bloqueó el audio: usar respaldo.
    }
  }
  await speakWithSystemVoice(text)
}
