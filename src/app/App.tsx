import { useEffect } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { MotionConfig } from 'motion/react'
import { useSession } from '../state/session.ts'
import { HomeScreen } from './screens/HomeScreen.tsx'
import { WhoScreen } from './screens/WhoScreen.tsx'
import { PicturePasswordScreen } from './screens/PicturePasswordScreen.tsx'
import { PlayLayout } from './play/PlayLayout.tsx'
import { MapScreen } from './play/MapScreen.tsx'
import { LessonRoute } from './play/LessonScreen.tsx'
import { ReviewScreen } from './play/ReviewScreen.tsx'
import { StickerBook } from './play/StickerBook.tsx'
import { Wardrobe } from './play/Wardrobe.tsx'
import { startAutoSync } from '../progress/sync.ts'
import { DesignScreen } from './screens/DesignScreen.tsx'
import { DesignGameScreen } from './screens/DesignGameScreen.tsx'
import { DesignIconScreen } from './screens/DesignIconScreen.tsx'
import { ComingSoonScreen } from './screens/ComingSoonScreen.tsx'
import { ParentGuard } from '../parents/ParentGuard.tsx'
import { LoginScreen } from '../parents/LoginScreen.tsx'
import { FamilySetupScreen } from '../parents/FamilySetupScreen.tsx'
import { ParentDashboard } from '../parents/ParentDashboard.tsx'
import { ChildReportScreen } from '../parents/ChildReportScreen.tsx'
import { ChildFormScreen } from '../parents/ChildFormScreen.tsx'
import { ResetPasswordScreen } from '../parents/ResetPasswordScreen.tsx'
import { PrivacyScreen } from '../parents/PrivacyScreen.tsx'
import { DeepLinks } from './DeepLinks.tsx'

export function App() {
  const init = useSession((s) => s.init)
  useEffect(() => init(), [init])
  useEffect(() => startAutoSync(), [])

  return (
    // Respeta la preferencia del sistema de reducir animaciones.
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <DeepLinks />
        <Routes>
          {/* Niños */}
          <Route path="/" element={<HomeScreen />} />
          <Route path="/who" element={<WhoScreen />} />
          <Route path="/who/:childId" element={<PicturePasswordScreen />} />
          <Route path="/play" element={<PlayLayout />}>
            <Route index element={<MapScreen />} />
            <Route path="lesson/:lessonId" element={<LessonRoute />} />
            <Route path="review" element={<ReviewScreen />} />
            <Route path="stickers" element={<StickerBook />} />
            <Route path="pip" element={<Wardrobe />} />
          </Route>

          {/* Adultos (sin candado: hay que escribir correo y contraseña) */}
          <Route path="/parents/login" element={<LoginScreen />} />
          <Route path="/parents/setup" element={<FamilySetupScreen />} />
          <Route path="/parents/reset-password" element={<ResetPasswordScreen />} />
          <Route path="/privacy" element={<PrivacyScreen />} />

          {/* Zona de padres (con candado para adultos) */}
          <Route path="/parents" element={<ParentGuard />}>
            <Route index element={<ParentDashboard />} />
            <Route path="children/new" element={<ChildFormScreen key="new" />} />
            <Route path="children/:childId" element={<ChildFormScreen />} />
            <Route path="children/:childId/report" element={<ChildReportScreen />} />
          </Route>

          {import.meta.env.DEV && <Route path="/design" element={<DesignScreen />} />}
          {import.meta.env.DEV && <Route path="/design/game/:kind" element={<DesignGameScreen />} />}
          {import.meta.env.DEV && <Route path="/design/icon/:kind" element={<DesignIconScreen />} />}
          <Route path="*" element={<ComingSoonScreen />} />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  )
}
