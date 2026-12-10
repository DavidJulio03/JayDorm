'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { StudentProfile } from '@/domain/student';
import {
  getRepositories,
  type JayDormRepositories,
  type StudentProfilePatch,
} from '@/lib/repositories';

export type SessionStatus = 'loading' | 'authenticated' | 'unauthenticated';

export interface SessionContextValue {
  status: SessionStatus;
  student: StudentProfile | null;
  repositories: JayDormRepositories;
  refreshSession: () => Promise<StudentProfile | null>;
  setAuthenticatedStudent: (student: StudentProfile) => void;
  updateStudent: (patch: StudentProfilePatch) => Promise<StudentProfile>;
  logout: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export interface SessionProviderProps {
  children: ReactNode;
  repositories?: JayDormRepositories;
  initialStudent?: StudentProfile | null;
}

export function SessionProvider({ children, repositories, initialStudent }: SessionProviderProps) {
  const activeRepositories = useMemo(() => repositories ?? getRepositories(), [repositories]);

  const [student, setStudent] = useState<StudentProfile | null>(initialStudent ?? null);
  const [status, setStatus] = useState<SessionStatus>(() => {
    if (initialStudent === undefined) {
      return 'loading';
    }
    return initialStudent ? 'authenticated' : 'unauthenticated';
  });

  useEffect(() => {
    if (initialStudent !== undefined) {
      return;
    }
    let cancelled = false;

    async function loadCurrentStudent() {
      try {
        const current = await activeRepositories.profile.getCurrentStudent();
        if (cancelled) {
          return;
        }
        setStudent(current);
        setStatus(current ? 'authenticated' : 'unauthenticated');
      } catch {
        if (!cancelled) {
          setStudent(null);
          setStatus('unauthenticated');
        }
      }
    }

    void loadCurrentStudent();
    return () => {
      cancelled = true;
    };
  }, [activeRepositories, initialStudent]);

  const refreshSession = useCallback(async () => {
    const current = await activeRepositories.profile.getCurrentStudent();
    setStudent(current);
    setStatus(current ? 'authenticated' : 'unauthenticated');
    return current;
  }, [activeRepositories]);

  const setAuthenticatedStudent = useCallback((nextStudent: StudentProfile) => {
    setStudent(nextStudent);
    setStatus('authenticated');
  }, []);

  const updateStudent = useCallback(
    async (patch: StudentProfilePatch) => {
      const updated = await activeRepositories.profile.updateCurrentStudent(patch);
      setStudent(updated);
      setStatus('authenticated');
      return updated;
    },
    [activeRepositories],
  );

  const logout = useCallback(async () => {
    await activeRepositories.auth.logout();
    setStudent(null);
    setStatus('unauthenticated');
  }, [activeRepositories]);

  const value = useMemo<SessionContextValue>(
    () => ({
      status,
      student,
      repositories: activeRepositories,
      refreshSession,
      setAuthenticatedStudent,
      updateStudent,
      logout,
    }),
    [
      status,
      student,
      activeRepositories,
      refreshSession,
      setAuthenticatedStudent,
      updateStudent,
      logout,
    ],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession must be used inside a SessionProvider.');
  }
  return context;
}
