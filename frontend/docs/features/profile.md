# Feature: Perfil Propio y Preferencias (`profile`)

- **Estado:** `[Implementado — Fase 7 | Unificado Dark Glassmorphism, Photo Preview y Slider — Fase 10]`
- **Ruta:** `/profile` (`src/app/(main)/profile/page.tsx`)
- **Módulo fuente:** `src/features/profile/` + `src/domain/student/` + `src/domain/residence/` + `src/domain/compatibility/`

---

## 1. Objetivo desde el POV del Usuario Final

Permitir al estudiante revisar cómo ven los demás su tarjeta verificada `@etown.edu`, ajustar sus hábitos de convivencia, residencias preferidas y pesos de compatibilidad (recalculando de inmediato el orden de `% Match` en `/discover`), pausar temporalmente su visibilidad si ya encontró roommate sin perder sus matches ni chats actuales, y cerrar sesión.

---

## 2. Arquitectura y Componentes Implementados

- `ProfileWorkspace`: orquestador cliente envuelto en `ProtectedShell` (`<AppShell>`), con skeleton de carga y layout responsivo de 12 columnas (editor + vista previa sticky + pausa).
- `ProfileHeader`: avatar, nombre, año académico, carrera, badge `Verified @etown.edu`, badge condicional `Paused in Discover` y botón `Log out`.
- `ProfilePreviewCard`: tarjeta fotográfica Dark Glassmorphism (`Discover Profile Preview`) alineada con `CandidateCard` (cabecera con foto hero 4:3 validada con `isRenderableImageSrc` y respaldo por iniciales, overlay de identidad, badge `Verified @etown.edu`, 4 mini-cards `.glass-surface` de hábitos y residencia, política de invitados, residencias secundarias, bio y pesos normalizados).
- `ProfileHabitsForm` + `ProfileResidenceWeights`: formulario glass validado con Zod (`profileDraftSchema`), correo `@etown.edu` solo lectura (`bg-white/[0.03]`), selector de hasta 3 residencias Etown con estado activo luminoso, presets de prioridad con estado activo resaltado y 4 controles `<Slider>` de `@/shared/ui` con pista accesible `aria-describedby`.
- `ProfilePauseCard`: switch accesible (`role="switch"`, `aria-checked`) **"Pause my profile (I found a roommate)"** con banner informativo y anuncio `role="status"`.
- `useProfileEditor`: sincroniza borrador contra `useSession()` sin `setState` síncrono en `useEffect`, persiste cambios con `updateStudent()`, alterna `isPaused` preservando matches existentes y redirige a `/login` tras `logout()`.

---

## 3. Reglas de Negocio y UX

- El correo institucional `@etown.edu` se muestra en modo `readOnly` (nunca editable desde `/profile`) para preservar la integridad de verificación universitaria.
- Guardar cambios valida con Zod (`fullName >= 2`, `major >= 2`, `bio >= 10`, `1–3` residencias Etown, suma de pesos > 0), anuncia confirmación vía `role="status"` y actualiza los candidatos ordenados de `/discover`.
- Activar **"Pause my profile"** oculta al estudiante del ranking de Discover de otros pares mientras mantiene accesibles todos los matches mutuos y chats en `/matches` y `/chat/[matchId]`.

---

## 4. Cobertura de Tests TDD y E2E Verificada

1. `tests/integration/profile.flow.test.tsx`:
   - Verificación solo lectura de `@etown.edu` y correspondencia fiel de `Discover Profile Preview`.
   - Límite máximo de 3 residencias Etown, edición completa de hábitos/pesos y recálculo inmediato en `discover.getCandidates()` (`Liam Okafor` al 100%).
   - Bloqueo de guardado con errores Zod accesibles (`role="alert"`, `aria-invalid="true"`).
   - Toggle `"Pause my profile"` actualizando `isPaused` y preservando `match-seed-chloe`.
   - Cierre de sesión limpiando estado autenticado y redirigiendo a `/login`.
   - Auditoría `expectNoA11yViolations` (`axe-core`) sin violaciones en todos los estados.
2. `tests/e2e/mutual-chat-gate.spec.ts`: flujo real end-to-end de `/profile`, recálculo reflejado en `/discover`, pausa y logout en desktop y mobile con `@axe-core/playwright`.
