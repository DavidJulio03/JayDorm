# Feature: Matches y Chat Condicionado a Match Mutuo (`matches` & `chat`)

- **Estado:** `[Implementado — Fase 6 | Unificado Dark Glassmorphism — Fase 10]`
- **Rutas:** `/matches` y `/chat/[matchId]`
- **Módulos fuente:** `src/features/matches/`, `src/features/chat/` + `src/domain/match/` + `src/app/(main)/{matches/page.tsx,chat/[matchId]/page.tsx}`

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

- Encabezado con perfil del roommate, `%` de compatibilidad, residencia principal, botón de detalle rápido (`PeerProfileModal`) y acción **Unmatch** (`UnmatchConfirmModal`).
- Candado de acceso estricto (`ChatLockedState`) sin compositor de mensajes para razones `NOT_FOUND` (`"Match Not Found"`), `PENDING_MUTUAL_MATCH` (`"Chat Locked Until Mutual Match"`) y `UNMATCHED` (`"Conversation Closed"`), con enlaces seguros de vuelta a `/matches` y `/discover`.
- **Icebreakers sugeridos** (`IcebreakerBar`) cuando la conversación aún no tiene mensajes, generados a partir de afinidades reales mediante `buildChatIcebreakers` (al seleccionar una sugerencia se rellena y enfoca el compositor).
- Lista de mensajes (`ChatMessageList`) con agrupación clara emisor/receptor, marcas de tiempo legibles y envío mediante formulario (`Enter` o botón `Send`).
- Envío optimista (`useMatchChat`) con validación mediante `chatMessageBodySchema`, manejo de error y botón `Retry` si falla la entrega.
- Acción **Unmatch**: confirma con el usuario, llama a `repositories.matchChat.unmatch(matchId)`, elimina el match de `/matches` y bloquea inmediatamente el acceso al chat (`UNMATCHED`).

---

## 3. Arquitectura Implementada (`matches` & `chat`)

- **`src/features/matches/`:** `useMatchesList` (`useSession`, filtrado defensivo `canOpenMatchChat`, ordenamiento por fecha descendente), `MatchListCard` (`Avatar`, `Badge` verificado/compatibilidad/residencia, unread pill, highlights y link `/chat/[matchId]`), `MatchesWorkspace` (estados `loading`, `error` con reintento, `empty` hacia `/discover` y lista de matches).
- **Matches (`/matches`):** tarjetas `.glass-panel` con hover luminoso, icono de estado vacío en contenedor glass, píldora de no leídos e enlaces `Explore Discover` / `Open Chat` con alineación horizontal de iconos (`whitespace-nowrap [&>svg]:shrink-0`).
- **`src/features/chat/`:** `useMatchChat` (fetch seguro `getMessages`, defensa adicional `canOpenMatchChat`, mensajes optimistas y retry, icebreakers y flujo `confirmUnmatch`), `ChatLockedState` (icono candado glass y CTAs alineados), `ChatHeader` (divisor superior `border-white/10` y enlace `Back to Matches` alineado), `IcebreakerBar` (panel `.glass-surface` y botones glass interactivos), `ChatMessageList` (burbujas de mensaje diferenciadas glass/azul Etown), `ChatComposer`, `PeerProfileModal` (con `<Avatar>` y 4 tarjetas `.glass-surface`), `UnmatchConfirmModal`, `ChatWorkspace`, `chat-formatters.ts`.

---

## 4. Tests Funcionales y a11y Verificados

Suite [`tests/integration/match-chat.flow.test.tsx`](../../tests/integration/match-chat.flow.test.tsx):

1. `/matches` lista únicamente estudiantes con match mutuo activo (`Chloe Miller`, `89% Match`, `1 unread`, enlace `/chat/match-seed-chloe`) y excluye matches pendientes (`Ethan Ward`), mostrando `EmptyState` hacia `/discover` y recuperación de error con `Try again`.
2. Navegar a `/chat/[matchId]` con un `matchId` inexistente (`NOT_FOUND`), `pending` (`PENDING_MUTUAL_MATCH`) o `unmatched` (`UNMATCHED`) **bloquea** el compositor de mensajes y muestra enlace seguro a `/matches`.
3. En un match mutuo nuevo sin mensajes previos (`Elena Rodriguez`), muestra _icebreakers_ basados en afinidades compartidas que rellenan el compositor al hacer clic y desaparecen tras enviar el mensaje.
4. Validación de mensajes vacíos/espacios (`chatMessageBodySchema`), envío inmediato con `Enter`, reintento accesible (`Retry`) ante fallo temporal de red y apertura/cierre (`Escape`) del modal de perfil rápido.
5. Confirmar **Unmatch** revoca el match, bloquea inmediatamente el chat (`Conversation Closed`) y elimina el match de `/matches`.
6. Pasa auditoría `axe-core` (`expectNoA11yViolations`) en todos los estados (`/matches`, vacío, bloqueos de chat, chat nuevo con icebreakers, chat activo y modal de confirmación).
