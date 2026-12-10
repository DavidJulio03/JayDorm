# Flujos de Datos y Comportamiento — JayDorm

Este documento describe los flujos críticos desde el punto de vista del usuario final y cómo viajan los datos entre UI, `features/`, `domain/` y `lib/`.

---

## 1. Mapa General de Navegación del Estudiante

```mermaid
flowchart LR
    LAND["Landing / Login (@etown.edu)"] --> AUTH{"¿Correo @etown.edu verificado?"}
    AUTH -- "No / Otro dominio" --> ERR["Error claro de dominio institucional"]
    AUTH -- "Si" --> ONB_CHK{"¿Onboarding completo?"}
    ONB_CHK -- "No" --> ONB["Onboarding 6 pasos"]
    ONB --> DISC["Discover ordenado por % Match"]
    ONB_CHK -- "Si" --> DISC
    DISC --> ACT{"Accion del usuario"}
    ACT -- "Pass (Izquierda / X)" --> DISC
    ACT -- "Like (Derecha / Corazon)" --> MUT{"¿Match Mutuo?"}
    MUT -- "No" --> DISC
    MUT -- "Si" --> MODAL["Modal Celebracion de Match"]
    MODAL --> CHAT["Chat Habilitado /chat/[matchId]"]
    MODAL --> DISC
    DISC --> PROF["Perfil y Preferencias /profile"]
    PROF -- "Actualiza habitos" --> DISC
```

---

## 2. Flujo 1: Verificación Exclusiva `@etown.edu` (`/login`)

1. El usuario ingresa su correo en el formulario de acceso.
2. El cliente normaliza (`trim().toLowerCase()`) y valida con `src/domain/student/` que termine exactamente en `@etown.edu` (con usuario válido delante).
   - Si ingresa `@gmail.com`, `@yahoo.com` u otro dominio, la UI muestra error accesible inmediato sin enviar solicitud OTP.
3. Si el correo es `@etown.edu`, `authService.requestOtp(email)` solicita un código de 6 dígitos.
4. El usuario introduce el código de 6 dígitos; en modo `mock` se acepta el código de prueba documentado en [API_CONTRACT.md](./API_CONTRACT.md).
5. Al verificar correctamente:
   - Si `profile.onboardingCompleted === false`, navega a `/onboarding`.
   - Si `profile.onboardingCompleted === true`, navega a `/discover`.

---

## 3. Flujo 2: Onboarding de Convivencia (`/onboarding`)

Wizard guiado de 6 pasos con transiciones direccionales en Framer Motion y guardado progresivo:

1. **Identidad académica:** Nombre completo, foto/avatar, año académico (`Freshman`, `Sophomore`, `Junior`, `Senior`, `Grad`), carrera (_major_) y biografía breve.
2. **Horario de sueño (`sleepSchedule`):**
   - `early-bird` (duerme antes de las 11:00 PM / despierta temprano), `balanced`, `night-owl` (activo después de la medianoche) + sensibilidad a luz/alarmas.
3. **Limpieza y orden (`cleanliness`):** Escala 1–5 con descriptores claros (_1 = Relaxed_, _3 = Tidy common areas_, _5 = Spotless daily_).
4. **Nivel de ruido y visitas (`noiseLevel` & `guestsPolicy`):**
   - Ruido (`quiet`, `moderate`, `social`) y política de invitados (`rarely`, `weekends`, `anytime`).
5. **Residencia preferida (`preferredResidences`):**
   - Selección priorizada dentro del catálogo oficial de Elizabethtown College (`Brinser`, `Founders`, `Myer`, `Ober`, `Royer`, `Schlosser`, `Vera Hackman Apartments`, `Schreiber Quadrangle / The Quads`, `Campus Houses`, o `No preference`).
6. **Prioridades personales (`weights`):**
   - Qué factor pesa más al buscar roommate (sueño, limpieza, ruido o residencia). Al finalizar, marca `onboardingCompleted = true` y redirige a `/discover`.

---

## 4. Flujo 3: Algoritmo Puro de Compatibilidad (`src/domain/compatibility/`)

El ordenamiento en Discover es determinista, puro y transparente para que el estudiante entienda **por qué** aparece cada candidato arriba:

- **Pesos base por defecto** (ajustables según las prioridades del estudiante, siempre normalizados a suma `1.0`):
  - **Horario de sueño:** `35%`
  - **Limpieza:** `25%`
  - **Ruido e invitados:** `20%`
  - **Residencia preferida:** `20%`
- **Cálculo por dimensión (`0` a `100` puntos):**
  - _Sueño:_ `100` si coincide exacto (`early-bird` ↔ `early-bird`), `60` si uno es `balanced`, `15` si son opuestos (`early-bird` ↔ `night-owl`). Ajuste ligero por sensibilidad a luz/alarma.
  - _Limpieza:_ `100 - |cleanlinessA - cleanlinessB| * 22` (acotado entre `10` y `100`).
  - _Ruido e invitados:_ Combina coincidencia en `noiseLevel` (`65%`) y `guestsPolicy` (`35%`).
  - _Residencia preferida:_ `100` si coinciden en primera preferencia, `80` si coincide con preferencia secundaria o alguno eligió `no-preference`, `35` si no coinciden.
- **Resultado:** `totalScore` redondeado (`0–100`), listado `dimensions[]` con estado (`aligned`, `neutral`, `friction`) y `highlights[]` legibles (ej. `"Same preferred dorm: Myer Hall"`).
- **Ordenamiento en Discover:** Descendente por `totalScore` (desempate por coincidencias en primera residencia y actividad reciente).

---

## 5. Flujo 4 y 5: Swipe, Match Mutuo y Candado de Chat

```mermaid
sequenceDiagram
    actor U as Estudiante A
    participant D as DiscoverPage
    participant R as MatchRepository
    participant M as MatchCelebrationModal
    participant C as ChatPage (/chat/[matchId])

    U->>D: Swipe derecha o click en Like sobre Estudiante B
    D->>R: submitSwipe(candidateId, "like")
    R-->>D: { isMutualMatch: true, match }
    D->>M: Abre overlay de celebracion con afinidades compartidas
    U->>M: Click en "Send a Message"
    M->>C: Navega a /chat/[matchId]
    C->>R: getMatchAccess(matchId)
    alt Match mutuo activo
        R-->>C: { allowed: true, match, messages }
        U->>C: Envia mensaje (UI optimista + persistencia)
    else Match inexistente, pendiente o deshecho
        R-->>C: { allowed: false, reason }
        C-->>U: Muestra bloqueo seguro + enlace a /matches
    end
```

### Reglas Críticas del Chat

- Un `like` unidireccional **nunca** crea conversación ni aparece en `/matches`.
- Solo cuando `submitSwipe` devuelve `isMutualMatch: true` (o al consultar `/matches` activos), el usuario desbloquea el canal de mensajes.
- Si el usuario ejecuta **Unmatch** desde `/chat/[matchId]`, la conversación desaparece inmediatamente de `/matches` y cualquier acceso posterior a esa URL muestra el estado bloqueado.

---

## 6. Flujo 6: Edición de Perfil (`/profile`)

1. El estudiante puede editar su bio, año/carrera, hábitos de convivencia, residencia preferida y pesos de compatibilidad.
2. Al guardar cambios, `ProfileService` persiste el perfil actualizado e invalida/recalcula la cola de Discover para que los porcentajes y el orden reflejen inmediatamente las nuevas preferencias.
3. El estudiante puede activar **"Pause my profile"** (ej. cuando ya encontró roommate) para ocultar su tarjeta en Discover sin perder sus matches ni chats existentes.
