# Contrato de API Frontend ↔ Backend — JayDorm

Este documento define las interfaces TypeScript y endpoints HTTP que `src/lib/repositories/` consumirá desde `backend/` cuando `NEXT_PUBLIC_API_MODE=api`. Mientras `NEXT_PUBLIC_API_MODE=mock`, estos mismos tipos gobiernan el repositorio en memoria para garantizar paridad total.

---

## 1. Catálogo de Residencias de Elizabethtown College

Identificadores canónicos (`ResidenceId`) en `src/domain/residence/`:

| ID              | Nombre Visible (UI)              | Categoría                |
| :-------------- | :------------------------------- | :----------------------- |
| `brinser`       | Brinser Residence Hall           | Traditional / ILU Suites |
| `founders`      | Founders Residence Hall          | Traditional Hall         |
| `myer`          | Myer Residence Hall              | Traditional Hall         |
| `ober`          | Ober Residence Hall              | Traditional Hall         |
| `royer`         | Royer Residence Hall             | Traditional Hall         |
| `schlosser`     | Schlosser Residence Hall         | Traditional Hall         |
| `hackman`       | Vera Hackman Apartments          | Upperclassmen Apartments |
| `quads`         | Schreiber Quadrangle (The Quads) | Townhouse / ILU          |
| `campus-houses` | Campus Houses                    | Independent Living       |
| `no-preference` | Open / No Preference             | Flexible                 |

---

## 2. Modelos de Dominio Compartidos

```ts
export type AcademicYear = 'freshman' | 'sophomore' | 'junior' | 'senior' | 'grad';
export type SleepSchedule = 'early-bird' | 'balanced' | 'night-owl';
export type NoiseLevel = 'quiet' | 'moderate' | 'social';
export type GuestsPolicy = 'rarely' | 'weekends' | 'anytime';

export interface LivingHabits {
  sleepSchedule: SleepSchedule;
  lightAndAlarmSensitive: boolean;
  cleanliness: 1 | 2 | 3 | 4 | 5;
  noiseLevel: NoiseLevel;
  guestsPolicy: GuestsPolicy;
  preferredResidences: ResidenceId[]; // ordenado por prioridad (máx. 3)
}

export interface CompatibilityWeights {
  sleep: number;
  cleanliness: number;
  noise: number;
  residence: number;
}

export interface StudentProfile {
  id: string;
  email: `${string}@etown.edu`;
  emailVerified: boolean;
  fullName: string;
  academicYear: AcademicYear;
  major: string;
  bio: string;
  avatarUrl?: string;
  habits: LivingHabits;
  weights: CompatibilityWeights;
  isPaused: boolean;
  onboardingCompleted: boolean;
}
```

### Compatibilidad, Discover, Matches y Chat

```ts
export type DimensionKey = 'sleep' | 'cleanliness' | 'noise' | 'residence';

export interface DimensionBreakdown {
  key: DimensionKey;
  score: number; // 0-100
  status: 'aligned' | 'neutral' | 'friction';
  summary: string;
}

export interface CompatibilityResult {
  totalScore: number; // 0-100
  dimensions: DimensionBreakdown[];
  highlights: string[];
}

export interface DiscoverCandidate {
  profile: Omit<StudentProfile, 'email' | 'weights'>;
  compatibility: CompatibilityResult;
}

export type MatchStatus = 'pending' | 'matched' | 'unmatched';

export interface MutualMatch {
  matchId: string;
  status: MatchStatus;
  matchedAt: string; // ISO-8601
  peer: Omit<StudentProfile, 'email' | 'weights'>;
  compatibilityScore: number;
  sharedHighlights: string[];
  lastMessagePreview?: string;
  unreadCount: number;
}

export interface ChatMessage {
  id: string;
  matchId: string;
  senderId: string;
  body: string;
  createdAt: string; // ISO-8601
}
```

---

## 3. Endpoints REST Propuestos

| Dominio      | Método y Ruta                     | Request / Query                                   | Response Esperada                                                 |
| :----------- | :-------------------------------- | :------------------------------------------------ | :---------------------------------------------------------------- |
| **Auth**     | `POST /auth/request-otp`          | `{ email }` (solo `@etown.edu`)                   | `{ sent: true, expiresInSeconds: number }`                        |
| **Auth**     | `POST /auth/verify-otp`           | `{ email, code }`                                 | `{ sessionToken, student: StudentProfile }`                       |
| **Auth**     | `POST /auth/logout`               | —                                                 | `{ ok: true }`                                                    |
| **Profile**  | `GET /me`                         | —                                                 | `StudentProfile`                                                  |
| **Profile**  | `PATCH /me`                       | `Partial<StudentProfile>`                         | `StudentProfile`                                                  |
| **Discover** | `GET /discover`                   | `?residence=&minScore=&year=`                     | `{ candidates: DiscoverCandidate[] }` (ordenados desc. por score) |
| **Swipes**   | `POST /swipes`                    | `{ targetStudentId, decision: 'like' \| 'pass' }` | `{ isMutualMatch: boolean, match?: MutualMatch }`                 |
| **Matches**  | `GET /matches`                    | —                                                 | `{ matches: MutualMatch[] }`                                      |
| **Matches**  | `DELETE /matches/:matchId`        | —                                                 | `{ unmatched: true }`                                             |
| **Chat**     | `GET /matches/:matchId/messages`  | `?cursor=`                                        | `200 { match, messages }` o `403 { code: 'NOT_MUTUAL_MATCH' }`    |
| **Chat**     | `POST /matches/:matchId/messages` | `{ body: string }`                                | `201 ChatMessage` o `403 { code: 'NOT_MUTUAL_MATCH' }`            |

---

## 4. Convenciones del Modo `Mock` (Desarrollo y Tests)

- En modo `mock` (`NEXT_PUBLIC_API_MODE=mock`):
  - Cualquier correo válido `@etown.edu` puede iniciar sesión usando el código OTP de prueba `123456`.
  - Se incluye un dataset semilla realista de estudiantes de Elizabethtown College distribuidos entre _Myer Hall_, _Founders Hall_, _Schlosser Hall_, _Vera Hackman_ y _The Quads_, incluyendo al menos dos perfiles configurados para generar **match mutuo** inmediato al hacer _Like_ y un match activo previo para pruebas de chat.
