import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { Capacitor } from '@capacitor/core'
import { App as NativeApp } from '@capacitor/app'
import { completeAuthCallback } from '../data/authRedirect.ts'

/**
 * En Android, cuando un enlace de correo (confirmar cuenta, nueva contraseña)
 * abre la app, termina el inicio de sesión y va a la pantalla que corresponde.
 */
export function DeepLinks() {
  const navigate = useNavigate()
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    const handle = NativeApp.addListener('appUrlOpen', ({ url }) => {
      void completeAuthCallback(url).then((next) => {
        if (next) navigate(next, { replace: true })
      })
    })
    return () => void handle.then((h) => h.remove())
  }, [navigate])
  return null
}
