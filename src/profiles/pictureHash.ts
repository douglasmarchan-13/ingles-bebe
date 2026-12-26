/**
 * Hash local de la contraseña de dibujos, para poder verificarla sin internet.
 * Usa SHA-256 con el id del niño como "sal". Si el navegador no ofrece
 * crypto.subtle (p. ej. http en la red local durante el desarrollo), devuelve
 * undefined y simplemente no se guarda copia local.
 */
export async function localPictureHash(childId: string, sequence: string[]): Promise<string | undefined> {
  if (!globalThis.crypto?.subtle) return undefined
  const bytes = new TextEncoder().encode(`${childId}|${sequence.join('|')}`)
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}
