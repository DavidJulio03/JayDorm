# Sistema de Diseño — JayDorm (Elizabethtown College)

La estética de **JayDorm** evoluciona hacia **Dark Glassmorphism moderno (Etown Night)** sobre lienzo profundo `#05070D` con halos radiales sutiles de **Elizabethtown College** y contraste verificado WCAG 2 AA (`>= 4.5:1`).

---

## 1. Tokens de Marca en Tailwind CSS v4 (`@theme`)

Todos los tokens se definen CSS-first en `src/app/globals.css` dentro de `@theme` (sin `tailwind.config.ts` heredado):

| Token CSS                  | Valor Hex | Uso Principal                                                             |
| :------------------------- | :-------- | :------------------------------------------------------------------------ |
| `--color-canvas`           | `#05070D` | Fondo base negro profundo con halos radiales azul Etown / cielo           |
| `--color-surface`          | `#0E1526` | Base translúcida de paneles glass, modales, barra lateral y dock móvil    |
| `--color-surface-elevated` | `#162038` | Controles `<select>` y superficies elevadas sobre glass                   |
| `--color-etown-blue`       | `#1D5ED6` | CTA primario, enlaces activos y barra rellena de progreso (AA con blanco) |
| `--color-etown-blue-hover` | `#2563EB` | Hover de CTAs primarios manteniendo contraste AA con blanco               |
| `--color-etown-navy`       | `#F8FAFC` | Encabezados y texto principal de alto contraste sobre superficies oscuras |
| `--color-jay-sky`          | `#38BDF8` | Badge verificado `@etown.edu`, iconos de acento, foco y thumb de `Slider` |
| `--color-etown-red`        | `#F87171` | Texto de alerta e icono _Pass_ sobre fondo oscuro (AA `> 5.8:1`)          |
| `--color-danger-solid`     | `#DC2626` | Botón destructivo `danger` con texto blanco (AA `4.83:1`)                 |
| `--color-etown-gray`       | `#293652` | Divisores y bordes oscuros sutiles                                        |
| `--color-ink`              | `#E2E8F0` | Texto base de párrafos                                                    |
| `--color-ink-muted`        | `#94A3B8` | Metadatos secundarios y hints accesibles (`> 6:1` sobre superficie)       |
| `--color-match-high`       | `#34D399` | Score alto (`>= 80%`), confirmaciones `role="status"` y sello `MATCH`     |
| `--color-match-solid`      | `#047857` | Botón sólido `match` y CTA `Send a Message` con texto blanco (AA)         |
| `--color-match-mid`        | `#FBBF24` | Compatibilidad media (`55% - 79%`)                                        |
| `--color-match-low`        | `#94A3B8` | Compatibilidad baja (`< 55%`)                                             |

### Utilidades Glass y Slider en `src/app/globals.css`

- `.glass-panel`: panel principal con `rgba(14, 21, 38, 0.72)`, `backdrop-filter: blur(22px)`, borde `rgba(255, 255, 255, 0.11)` e iluminación interior sutil.
- `.glass-surface`: sub-cards y píldoras con `rgba(255, 255, 255, 0.045)` y `backdrop-filter: blur(14px)`.
- `.jay-slider`: pista transparente sobre barra visual con relleno degradado Etown y thumb circular luminoso (`20px`, borde `#38BDF8`).

---

## 2. Tipografía (`next/font/google`)

- **Display / Títulos y Porcentajes (`--font-display`):** `Plus Jakarta Sans` (pesos `600`, `700`, `800`).
- **Cuerpo / UI y Chat (`--font-sans`):** `Inter` (pesos `400`, `500`, `600`).

---

## 3. Arquitectura Responsiva (`src/shared/layout/`)

| Breakpoint                  | Navegación                                                              | Comportamiento de Layout                                            |
| :-------------------------- | :---------------------------------------------------------------------- | :------------------------------------------------------------------ |
| **Móvil (`< 768px`)**       | `BottomNav` dock flotante glass (`bottom-3 inset-x-3 rounded-2xl`)      | `AppShell` reserva `pb-24` para que ningún contenido quede cubierto |
| **Escritorio (`>= 768px`)** | `SidebarNav` fija glass lateral izquierda (`w-64`, `backdrop-blur-2xl`) | `AppShell` reserva `md:pl-64`; atajos de teclado en `/discover`     |

---

## 4. Primitivas UI Compartidas y Unificación Visual (`src/shared/ui/`)

- `Button`: renderiza icono y texto como hijos directos del botón `inline-flex items-center justify-center gap-2 whitespace-nowrap [&>svg]:shrink-0` (evita apilamiento vertical provocado por `svg { display: block }`). Los `<Link>` estilizados como botón o navegación con iconos aplican igualmente `whitespace-nowrap [&>svg]:shrink-0`. Variantes: `primary | secondary | ghost | danger | match`, tamaños `sm | md | lg`.
- `Slider`: control `role="slider"` Dark Glassmorphism con label vinculada, píldora de valor (`valueDisplay`), barra de progreso degradada sobre track glass, `hint` enlazado vía `aria-describedby` y thumb luminoso `.jay-slider`, adoptado de forma uniforme tanto en Onboarding (`StepWeights`) como en Perfil (`ProfileResidenceWeights`).
- `Avatar`: valida rutas seguras mediante `isRenderableImageSrc` (rutas locales `/` y URLs `http:`/`https:`) antes de renderizar `next/image` con `object-cover object-top` y respaldo automático por iniciales cuando la URL está incompleta o ausente.
- `Card`, `Badge`, `Input`, `Select`, `ProgressBar`, `EmptyState`, `Skeleton`, `Modal`: unificados en Dark Glassmorphism AA-safe (`.glass-panel` / `.glass-surface`, divisores `border-white/10` y foco `outline-jay-sky`) en todas las rutas (`/`, `/login`, `/onboarding`, `/discover`, `/matches`, `/chat/[matchId]` y `/profile`).

---

## 5. Presets de Framer Motion (`src/shared/motion/`)

Todas las animaciones importan desde `motion/react` envueltas en `<MotionProvider>` (`<MotionConfig reducedMotion="user">`): `SPRING_CARD`, `SWIPE_THRESHOLDS`, `getSwipeDirection`, `getStepTransition`, `MATCH_POP` y `useReducedMotion` (animando únicamente `transform` y `opacity`).
