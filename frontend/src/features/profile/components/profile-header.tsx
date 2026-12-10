import { LogOut, PauseCircle } from 'lucide-react';
import type { StudentProfile } from '@/domain/student';
import { Avatar, Badge, Button, Card } from '@/shared/ui';
import { ACADEMIC_YEAR_LABELS } from '../utils/profile-validation';

export interface ProfileHeaderProps {
  student: StudentProfile;
  isLoggingOut: boolean;
  logoutError: string | null;
  onLogout: () => void;
}

export function ProfileHeader({
  student,
  isLoggingOut,
  logoutError,
  onLogout,
}: ProfileHeaderProps) {
  const displayName = student.fullName.trim() || 'Blue Jay Student';
  const yearLabel = ACADEMIC_YEAR_LABELS[student.academicYear];

  return (
    <Card className="border-etown-gray/80 bg-surface space-y-3 shadow-xs">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar name={displayName} src={student.avatarUrl} size="lg" />
          <div className="min-w-0 space-y-1">
            <h1 id="profile-heading" className="font-display text-etown-navy text-2xl font-bold">
              My Profile
            </h1>
            <p className="text-ink-muted truncate text-sm font-medium">
              {displayName} · {yearLabel} · {student.major || 'Undeclared'}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              {student.emailVerified ? <Badge variant="verified" /> : null}
              {student.isPaused ? (
                <Badge
                  variant="neutral"
                  className="border-match-mid/40 bg-match-mid/15 text-etown-navy"
                >
                  <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  Paused in Discover
                </Badge>
              ) : null}
            </div>
          </div>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={onLogout}
          isLoading={isLoggingOut}
          className="self-start sm:self-center"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Log out
        </Button>
      </div>

      {logoutError ? (
        <p role="alert" className="text-etown-red text-xs font-medium">
          {logoutError}
        </p>
      ) : null}
    </Card>
  );
}
