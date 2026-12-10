# Feature: Matches y Chat Condicionado a Match Mutuo (`matches` & `chat`)

- **Estado:** `[Planificado — Fase 6]`
- **Rutas:** `/matches` y `/chat/[matchId]`
- **Módulos fuente previstos:** `src/features/matches/`, `src/features/chat/` + `src/domain/match/`

---

## 1. Regla de Oro de Seguridad y Negocio

> **El chat SOLO existe y se habilita cuando hay un match mutuo activo (`status === 'matched'`).**

- Los _likes_ enviados sin respuesta jamás aparecen en `/matches` ni permiten abrir conversación.
- Navegar manualmente a `/chat/<id-invalido-o-pendiente>` verifica la elegibilidad mediante `canOpenMatchChat(match)` y muestra una pantalla de bloqueo segura (`ChatLockedState`) con explicación clara y botón de regreso a `/matches`.

---

## 2. Capacidades Previstas

### Lista de Matches (`/matches`)

- Lista de matches mutuos ordenados por actividad reciente o fecha de match.
- Cada fila muestra avatar, badge `@etown.edu`, `%` de compatibilidad, residencia compartida, vista previa del último mensaje y badge de no leídos.
- Estado vacío amigable invitando a explorar `/discover` cuando aún no hay matches mutuos.

### Sala de Chat (`/chat/[matchId]`)

- Encabezado con perfil del roommate, `%` de compatibilidad, botón de detalle rápido y menú de **Unmatch** (con confirmación accesible).
- **Icebreakers sugeridos** cuando la conversación aún no tiene mensajes, generados a partir de afinidades reales (ej. _"Ask how they feel about quiet hours in Myer Hall"_).
- Lista de mensajes con agrupación clara emisor/receptor, marcas de tiempo legibles y envío mediante formulario (`Enter` o botón `Send`).
- Envío optimista con manejo de error y reintento si falla la entrega.
- Acción **Unmatch**: confirma con el usuario, cambia estado a `unmatched`, elimina el match de `/matches` y bloquea inmediatamente el acceso al chat.

---

## 3. Casos de Test TDD Obligatorios (Escribir ANTES en Fase 6)

1. `/matches` lista únicamente estudiantes con match mutuo activo y muestra `EmptyState` cuando la lista está vacía.
2. Navegar a `/chat/[matchId]` con un `matchId` inexistente, `pending` o `unmatched` **bloquea** la UI de mensajes y muestra enlace seguro a `/matches`.
3. En un match mutuo activo, muestra _icebreakers_ basados en afinidades compartidas cuando no hay mensajes previos.
4. Escribir y enviar un mensaje lo muestra inmediatamente en la conversación y limpia el campo de texto; bloquea envíos vacíos o solo espacios.
5. Confirmar **Unmatch** revoca el match, bloquea/redirige fuera del chat y evita que siga apareciendo en `/matches`.
6. Pasa auditoría `axe-core` (`expectNoA11yViolations`) en `/matches` y `/chat/[matchId]`.
