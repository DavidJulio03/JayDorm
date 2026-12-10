import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthGate, LoginScreen } from '@/features/auth';
import {
  createMockRepositories,
  MOCK_OTP_CODE,
  RETURNING_STUDENT_EMAIL,
  RETURNING_STUDENT_PROFILE,
} from '@/lib/repositories';
import { SessionProvider } from '@/lib/session';
import { expectNoA11yViolations } from '../setup/a11y';

const mockPush = vi.fn();
const mockReplace = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
  }),
  usePathname: () => '/login',
}));

describe('@etown.edu Auth flow & AuthGate (user & a11y POV)', () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockReplace.mockClear();
  });

  it('rejects non-@etown.edu emails, normalizes whitespace/casing, validates OTP errors, and preserves email edit', async () => {
    const repos = createMockRepositories({ storage: null });
    const requestOtpSpy = vi.spyOn(repos.auth, 'requestOtp');
    const user = userEvent.setup();

    const { container } = render(
      <SessionProvider repositories={repos} initialStudent={null}>
        <LoginScreen />
      </SessionProvider>,
    );

    const emailInput = screen.getByLabelText(/elizabethtown email/i);
    await user.type(emailInput, 'student@gmail.com');
    await user.click(screen.getByRole('button', { name: /send verification code/i }));

    const domainError = await screen.findByRole('alert');
    expect(domainError).toHaveTextContent(/@etown\.edu/i);
    expect(emailInput).toHaveAttribute('aria-invalid', 'true');
    expect(requestOtpSpy).not.toHaveBeenCalled();

    await expectNoA11yViolations(container);

    await user.clear(emailInput);
    await user.type(emailInput, '  Alex.Jay@ETOWN.EDU ');
    await user.click(screen.getByRole('button', { name: /send verification code/i }));

    expect(await screen.findByText('alex.jay@etown.edu')).toBeInTheDocument();
    expect(requestOtpSpy).toHaveBeenCalledTimes(1);

    const otpInput = screen.getByLabelText(/6-digit verification code/i);
    await user.type(otpInput, '123');
    await user.click(screen.getByRole('button', { name: /verify & sign in/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/6-digit/i);
    expect(screen.getByText('alex.jay@etown.edu')).toBeInTheDocument();

    await user.clear(otpInput);
    await user.type(otpInput, '000000');
    await user.click(screen.getByRole('button', { name: /verify & sign in/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/invalid verification code/i);
    expect(screen.getByText('alex.jay@etown.edu')).toBeInTheDocument();

    await expectNoA11yViolations(container);

    await user.click(screen.getByRole('button', { name: /use another email/i }));
    const returnedEmailInput = await screen.findByLabelText(/elizabethtown email/i);
    expect(returnedEmailInput).toHaveValue('alex.jay@etown.edu');
  });

  it('routes new @etown.edu students to /onboarding and returning verified students to /discover', async () => {
    const newStudentRepos = createMockRepositories({ storage: null });
    const user = userEvent.setup();

    const firstRender = render(
      <SessionProvider repositories={newStudentRepos} initialStudent={null}>
        <LoginScreen />
      </SessionProvider>,
    );

    await user.type(screen.getByLabelText(/elizabethtown email/i), 'alex.jay@etown.edu');
    await user.click(screen.getByRole('button', { name: /send verification code/i }));
    await user.type(await screen.findByLabelText(/6-digit verification code/i), MOCK_OTP_CODE);
    await user.click(screen.getByRole('button', { name: /verify & sign in/i }));

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/onboarding');
    });

    firstRender.unmount();
    mockReplace.mockClear();

    const returningRepos = createMockRepositories({ storage: null });
    render(
      <SessionProvider repositories={returningRepos} initialStudent={null}>
        <LoginScreen />
      </SessionProvider>,
    );

    await user.type(screen.getByLabelText(/elizabethtown email/i), RETURNING_STUDENT_EMAIL);
    await user.click(screen.getByRole('button', { name: /send verification code/i }));
    await user.type(await screen.findByLabelText(/6-digit verification code/i), MOCK_OTP_CODE);
    await user.click(screen.getByRole('button', { name: /verify & sign in/i }));

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/discover');
    });
  });

  it('protects routes via AuthGate based on session and onboarding completion status', async () => {
    const repos = createMockRepositories({ storage: null });

    const guestView = render(
      <SessionProvider repositories={repos} initialStudent={null}>
        <AuthGate mode="require-onboarding-complete">
          <p>Protected Discover Area</p>
        </AuthGate>
      </SessionProvider>,
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/login');
    });
    expect(screen.queryByText(/protected discover area/i)).not.toBeInTheDocument();
    guestView.unmount();
    mockReplace.mockClear();

    const incompleteStudent = {
      ...RETURNING_STUDENT_PROFILE,
      onboardingCompleted: false,
    };

    const incompleteView = render(
      <SessionProvider repositories={repos} initialStudent={incompleteStudent}>
        <AuthGate mode="require-onboarding-complete">
          <p>Protected Discover Area</p>
        </AuthGate>
      </SessionProvider>,
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/onboarding');
    });
    expect(screen.queryByText(/protected discover area/i)).not.toBeInTheDocument();
    incompleteView.unmount();
    mockReplace.mockClear();

    render(
      <SessionProvider repositories={repos} initialStudent={RETURNING_STUDENT_PROFILE}>
        <AuthGate mode="require-onboarding-complete">
          <p>Protected Discover Area</p>
        </AuthGate>
      </SessionProvider>,
    );

    expect(screen.getByText(/protected discover area/i)).toBeInTheDocument();
    expect(mockReplace).not.toHaveBeenCalled();
  });
});
