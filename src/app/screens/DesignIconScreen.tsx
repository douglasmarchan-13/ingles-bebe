import { useEffect } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { Mascot } from '../../components/Mascot.tsx'

/**
 * Solo en desarrollo: dibuja el ícono y la pantalla de bienvenida de Android a
 * partir de Pip, para capturarlos como PNG en assets/ y luego generar los
 * tamaños de Android con `npm run android:icons`.
 *  - icon:       ícono completo (fondo + Pip), para Android antiguo y Play Store
 *  - foreground: solo Pip, dentro de la zona segura del ícono adaptable
 *  - background: solo el fondo del ícono adaptable
 *  - splash:     pantalla de bienvenida
 *  - feature:    imagen destacada de Google Play (1024 × 500)
 */
export function DesignIconScreen() {
  const { kind = 'icon' } = useParams()
  const [params] = useSearchParams()
  const size = Number(params.get('size') ?? 1024)

  // Fondo transparente en la página para capturar el primer plano sin fondo.
  useEffect(() => {
    const previous = document.body.style.background
    document.body.style.background = 'transparent'
    document.documentElement.style.background = 'transparent'
    return () => {
      document.body.style.background = previous
      document.documentElement.style.background = ''
    }
  }, [])

  if (kind === 'feature') return <FeatureGraphic />

  const withBackground = kind !== 'foreground'
  const withPip = kind !== 'background'
  // El ícono adaptable ya encoge el primer plano a la zona segura (66 % central),
  // así que aquí Pip llena casi todo el lienzo.
  const pipScale = kind === 'foreground' ? 0.9 : kind === 'splash' ? 0.32 : 0.78

  return (
    <div
      data-testid="icon"
      style={{
        width: size,
        height: size,
        display: 'grid',
        placeItems: 'center',
        background: withBackground
          ? 'radial-gradient(circle at 50% 38%, #fff7cf 0%, #ffe680 22%, #4cc9f0 23%, #2fb4e6 100%)'
          : 'transparent',
      }}
    >
      {withPip && (
        <div style={{ transform: `translateY(${size * 0.03}px)` }}>
          <Mascot mood="happy" size={size * pipScale} idle={false} />
        </div>
      )}
    </div>
  )
}

/** Imagen destacada de la ficha de Google Play: 1024 × 500, sin texto pequeño. */
function FeatureGraphic() {
  return (
    <div
      data-testid="icon"
      style={{
        width: 1024,
        height: 500,
        display: 'flex',
        alignItems: 'center',
        gap: 24,
        padding: '0 64px',
        boxSizing: 'border-box',
        background: 'radial-gradient(circle at 22% 40%, #fff7cf 0%, #ffe680 16%, #4cc9f0 17%, #2fb4e6 100%)',
        fontFamily: 'var(--font-kid)',
        color: '#fff',
      }}
    >
      <Mascot mood="cheer" size={330} idle={false} />
      <div>
        <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1, textShadow: '0 4px 0 #1b9ac9' }}>
          Little Explorers
        </div>
        <div style={{ fontSize: 40, fontWeight: 600, marginTop: 20, color: '#fffbe6' }}>
          Learn English with Pip!
        </div>
      </div>
    </div>
  )
}
