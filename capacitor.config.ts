import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  // Identificador único en Google Play. Cámbialo antes de publicar (no se puede cambiar después).
  appId: 'com.littleexplorers.app',
  appName: 'Little Explorers',
  webDir: 'dist',
  android: {
    // Sin depuración web en la versión de producción.
    webContentsDebuggingEnabled: false,
  },
}

export default config
