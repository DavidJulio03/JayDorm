# Feature: Autenticación y Verificación `@etown.edu` (`auth`)

- **Estado:** `[Planificado — Fase 4]`
- **Rutas:** `/` (Landing pública / redirección) y `/login`
- **Módulo fuente previsto:** `src/features/auth/` + `src/domain/student/`

---

## 1. Objetivo desde el POV del Usuario Final

Garantizar que **solo estudiantes verificados de Elizabethtown College (`@etown.edu`)** accedan a JayDorm mediante un flujo de entrada rápido, claro y libre de fricciones.

---

## 2. Componentes y Responsabilidades Previstas

- `LandingHero` (Server Component en `/` o delegado): presenta la propuesta de valor exclusiva `@etown.edu`, las residencias soportadas y CTA directo hacia `/login` (o redirige a `/discover` / `/onboarding` si ya hay sesión).
- `EtownLoginForm` (`'use client'`):
  - Paso A: captura de correo institucional (`@etown.edu`), normalización automática (`trim().toLowerCase()`) y validación inmediata con `etownEmailSchema`.
  - Paso B: verificación de código OTP de 6 dígitos con opción de reenvío y cambio de correo.
- `SessionGuard` / `AuthGate`: verifica sesión válida y estado `onboardingCompleted` para dirigir a `/onboarding` o `/discover`.

---

## 3. Reglas de Negocio y Estados UI

- **Dominio estricto:** Cualquier correo que no termine en `@etown.edu` (ej. `@gmail.com`, `@etown.com`, `@alumni.etown.edu` si no coincide, o texto vacío) debe mostrar error inline accesible vinculado con `aria-describedby` y **no** disparar `requestOtp`.
- **Estados obligatorios:**
  - `idle` (ingreso de email)
  - `submittingEmail` (botón deshabilitado + indicador accesible)
  - `awaitingOtp` (muestra email normalizado + input de 6 dígitos + botón "Use another email")
  - `verifyingOtp` / `error` (código incorrecto o expirado con opción de reintento)
  - `authenticated` (redirección automática según `onboardingCompleted`)

---

## 4. Casos de Test TDD Obligatorios (Escribir ANTES en Fase 4)

1. Rechaza correos personales (`student@gmail.com`) mostrando mensaje claro de exclusividad `@etown.edu` y sin avanzar al paso OTP.
2. Normaliza espacios y mayúsculas (` Alex.Jay@ETOWN.EDU`) aceptándolo como válido y enviando OTP.
3. Muestra error accesible ante código OTP incorrecto o incompleto sin borrar el correo capturado.
4. Permite volver atrás para corregir el correo desde el paso de OTP.
5. Completa verificación exitosa y dirige a `/onboarding` cuando el perfil está incompleto, o a `/discover` cuando ya completó onboarding.
6. Pasa auditoría automática `axe-core` (`expectNoA11yViolations`) sin violaciones de accesibilidad en ambos pasos.
