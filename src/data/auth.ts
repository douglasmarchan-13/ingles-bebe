import { supabase } from '../lib/supabase.ts'

export class AuthError extends Error {}

/** Traduce los errores de Supabase Auth a mensajes claros para el adulto. */
function friendly(message: string): string {
  const m = message.toLowerCase()
  if (m.includes('invalid login credentials')) return 'Wrong email or password.'
  if (m.includes('already registered') || m.includes('already been registered'))
    return 'This email already has an account. Try signing in.'
  if (m.includes('password should be') || m.includes('weak'))
    return 'Use a stronger password (8+ characters).'
  if (m.includes('email not confirmed')) return 'Please confirm your email first. Check your inbox.'
  if (m.includes('rate limit')) return 'Too many tries. Please wait a minute.'
  if (m.includes('fetch')) return 'No internet connection. Please try again.'
  return message
}

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
  if (error) throw new AuthError(friendly(error.message))
}

/** Devuelve `needsConfirmation` si el servidor exige confirmar el correo. */
export async function signUp(email: string, password: string): Promise<{ needsConfirmation: boolean }> {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: { emailRedirectTo: window.location.origin + '/parents' },
  })
  if (error) throw new AuthError(friendly(error.message))
  return { needsConfirmation: data.session === null }
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut()
}

export async function sendPasswordReset(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: window.location.origin + '/parents/reset-password',
  })
  if (error) throw new AuthError(friendly(error.message))
}

export async function updatePassword(password: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password })
  if (error) throw new AuthError(friendly(error.message))
}
