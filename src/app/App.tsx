import { BrowserRouter, Route, Routes } from 'react-router'
import { MotionConfig } from 'motion/react'
import { HomeScreen } from './screens/HomeScreen.tsx'
import { DesignScreen } from './screens/DesignScreen.tsx'
import { ComingSoonScreen } from './screens/ComingSoonScreen.tsx'

export function App() {
  return (
    // Respeta la preferencia del sistema de reducir animaciones.
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          {/* Fase 1: "Who's playing?", login de padres, zona de padres */}
          <Route path="/who" element={<ComingSoonScreen />} />
          <Route path="/parents" element={<ComingSoonScreen />} />
          {import.meta.env.DEV && <Route path="/design" element={<DesignScreen />} />}
          <Route path="*" element={<ComingSoonScreen />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  )
}
