# Sistema de Diseño — JayDorm (Elizabethtown College)

La estética de **JayDorm** combina la identidad oficial de los **Elizabethtown College Blue Jays** con un estilo editorial universitario limpio, legible y libre de ruido visual.

---

## 1. Tokens de Marca en Tailwind CSS v4 (`@theme`)

Todos los tokens se definen CSS-first en `src/app/globals.css` dentro de `@theme` (sin `tailwind.config.ts` heredado):

| Token CSS            | Valor Hex | Uso Principal                                                         |
| :------------------- | :-------- | :-------------------------------------------------------------------- |
| `--color-etown-blue` | `#004B98` | Color primario, botones de acción principal, pestaña activa           |
| `--color-etown-navy` | `#0A2240` | Encabezados, texto principal de alto contraste, shell oscuro opcional |
| `--color-jay-sky`    | `#3DB5E6` | Badge verificado `@etown.edu`, highlights de afinidad y celebración   |
| `--color-etown-red`  | `#E1261C` | Acción _Pass_, validaciones de error, unmatch/reportar                |
| `--color-etown-gray` | `#C8C8C8` | Bordes sutiles y divisores neutrales                                  |
| `--color-canvas`     | `#F6F8FB` | Fondo general de aplicación (modo claro por defecto)                  |
| `--color-surface`    | `#FFFFFF` | Tarjetas de perfil, modales y paneles laterales                       |
| `--color-ink`        | `#0F172A` | Texto base de párrafos                                                |
| `--color-ink-muted`  | `#475569` | Metadatos secundarios, subtítulos y etiquetas                         |
| `--color-match-high` | `#047857` | Compatibilidad alta (`>= 80%`) y CTA `match` (contraste AA >= 4.5:1)  |
| `--color-match-mid`  | `#D97706` | Compatibilidad media (`55% - 79%`)                                    |
| `--color-match-low`  | `#64748B` | Compatibilidad baja (`< 55%`)                                         |

> El sistema deja preparada la extensión futura a modo oscuro mediante `@custom-variant dark (&:where(.dark, .dark *));` siguiendo el patrón de Tailwind v4.

---

## 2. Tipografía (`next/font/google`)

- **Display / Títulos y Porcentajes (`--font-display`):** `Plus Jakarta Sans` (pesos `600`, `700`, `800`). Da claridad numérica a puntajes (`94% Match`) y nombres en tarjetas.
- **Cuerpo / UI y Chat (`--font-sans`):** `Inter` (pesos `400`, `500`, `600`). Legibilidad óptima en formularios y burbujas de mensaje.

---

## 3. Arquitectura Responsiva

| Breakpoint                  | Navegación                                                                        | Experiencia Discover                                                                                                                  |
| :-------------------------- | :-------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------ |
| **Móvil (`< 768px`)**       | `BottomNav` fija inferior con 4 rutas: _Discover, Matches, Chat, Profile_         | Tarjeta de perfil a ancho completo (`max-w-md`), gestos swipe horizontales y botones inferiores accesibles (_Pass_, _Info_, _Match_). |
| **Escritorio (`>= 768px`)** | `SidebarNav` fija lateral izquierda (240px) + accesos rápidos a matches recientes | Escenario centrado para el _deck_ + panel lateral derecho con el desglose detallado de las 4 dimensiones de compatibilidad.           |

### Atajos de Teclado Accesibles (Escritorio en `/discover`)

- `ArrowLeft`: Pass (descarta perfil actual).
- `ArrowRight`: Like (envía interés / evalúa match mutuo).
- `ArrowUp` o `Enter` sobre el botón de detalles: abre la ficha completa del estudiante.
- `Escape`: cierra modales o fichas abiertas devolviendo foco al disparador.

---

## 4. Primitivas UI Compartidas (`src/shared/ui/`)

Componentes base accesibles construidos con Tailwind v4 y `cn()` (`clsx` + `tailwind-merge`):

- `Button`: variantes `primary`, `secondary`, `ghost`, `danger`, `match`, tamaños `sm | md | lg`, estado `isLoading` accesible.
- `Badge`: variantes `verified` (icono check `@etown.edu`), `compatibility` (color automático según score), `residence`, `neutral`.
- `Card`: contenedor de superficie elevada con radios `rounded-2xl` y borde limpio.
- `Avatar`: imagen optimizada con `next/image` (`unoptimized`) y iniciales de respaldo consistentes.
- `Modal`: diálogo accesible (`role="dialog"`, `aria-modal="true"`, cierre por `Escape`/backdrop y restauración de foco al disparador).
- `Input`, `Select`, `ProgressBar`, `EmptyState`, `Skeleton`: controles semánticos con etiquetas vinculadas (`htmlFor` + `aria-describedby` para errores).

---

## 5. Presets de Framer Motion (`src/shared/motion/`)

Todas las animaciones importan desde `motion/react` y quedan envueltas en `<MotionProvider>` (`<MotionConfig reducedMotion="user">`):

| Preset / Utilidad   | Propósito                                             | Regla Técnica                                                                                  |
| :------------------ | :---------------------------------------------------- | :--------------------------------------------------------------------------------------------- |
| `SPRING_CARD`       | Física de retorno y salida de tarjetas swipe          | `stiffness: 320, damping: 28`; solo `x`, `rotate`, `opacity`                                   |
| `SWIPE_THRESHOLDS`  | Umbrales de decisión en Discover                      | `distancePx: 115`, `velocityPx: 500`                                                           |
| `getSwipeDirection` | Evalúa offset/velocidad a `'like'`, `'pass'` o `null` | Función pura reutilizable en gestos táctiles                                                   |
| `getStepTransition` | Transición direccional en Wizard de Onboarding        | Desplazamiento horizontal corto (`x: ±24`, `opacity`) según dirección `forward`/`backward`     |
| `MATCH_POP`         | Aparición del modal de celebración de match mutuo     | Escala sutil (`0.94 -> 1`) + `opacity`                                                         |
| `useReducedMotion`  | Adaptación de gestos y confeti/partículas             | Desactiva desplazamientos o efectos decorativos cuando el usuario prefiere movimiento reducido |

> **Prohibición:** Nunca animar `width`, `height`, `top`, `left` ni propiedades que disparen _layout thrashing_.
