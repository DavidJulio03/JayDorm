import type { ChatMessage, MutualMatch, SwipeDecision } from '@/domain/match';
import type { StudentProfile } from '@/domain/student';

export const DEFAULT_MOCK_STORAGE_KEY = 'jaydorm.mock.state.v1';

export interface MockStoreState {
  currentStudentId: string | null;
  studentsByEmail: Record<string, StudentProfile>;
  peers: StudentProfile[];
  swipesByStudent: Record<string, Record<string, SwipeDecision>>;
  matchesById: Record<string, MutualMatch>;
  matchOwnersById?: Record<string, string>;
  messagesByMatchId: Record<string, ChatMessage[]>;
}

export function resolveBrowserStorage(customStorage?: Storage | null): Storage | null {
  if (customStorage !== undefined) {
    return customStorage;
  }
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readMockState(
  storage: Storage | null,
  storageKey: string,
  createSeed: () => MockStoreState,
): MockStoreState {
  if (!storage) {
    return createSeed();
  }

  try {
    const raw = storage.getItem(storageKey);
    if (!raw) {
      return createSeed();
    }
    const parsed = JSON.parse(raw) as Partial<MockStoreState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.studentsByEmail || !parsed.matchesById) {
      return createSeed();
    }
    return parsed as MockStoreState;
  } catch {
    return createSeed();
  }
}

export function writeMockState(
  storage: Storage | null,
  storageKey: string,
  state: MockStoreState,
): void {
  if (!storage) {
    return;
  }

  try {
    storage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing write errors in mock mode.
  }
}
