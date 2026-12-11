import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OnboardingScreen } from '@/features/onboarding';
import {
  createMockRepositories,
  MOCK_OTP_CODE,
  RETURNING_STUDENT_PROFILE,
} from '@/lib/repositories';
import { SessionProvider } from '@/lib/session';
import { expectNoA11yViolations } from '../setup/a11y';

const mockReplace = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: mockReplace,
  }),
  usePathname: () => '/onboarding',
}));

describe('6-step Onboarding wizard (user & a11y POV)', () => {
  beforeEach(() => {
    mockReplace.mockClear();
  });

  it('validates step 1, preserves selections back/forward, enforces Etown 3-dorm limit, completes profile, and passes axe-core', async () => {
    const repos = createMockRepositories({ storage: null });
    const session = await repos.auth.verifyOtp('jordan.jay@etown.edu', MOCK_OTP_CODE);
    const user = userEvent.setup();

    const { container } = render(
      <SessionProvider repositories={repos} initialStudent={session.student}>
        <OnboardingScreen />
      </SessionProvider>,
    );

    expect(screen.getByText(/step 1 of 6/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /about you/i })).toBeInTheDocument();

    // 1. Validation blocks empty Step 1
    await user.click(screen.getByRole('button', { name: /continue/i }));
    const alerts = await screen.findAllByRole('alert');
    expect(alerts.length).toBeGreaterThanOrEqual(3);
    expect(screen.getByLabelText(/full name/i)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/major/i)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/short bio/i)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText(/step 1 of 6/i)).toBeInTheDocument();

    await expectNoA11yViolations(container);

    // Fill Step 1 and advance
    await user.type(screen.getByLabelText(/full name/i), 'Jordan Jay');
    await user.selectOptions(screen.getByLabelText(/academic year/i), 'sophomore');
    await user.type(screen.getByLabelText(/major/i), 'Data Science');
    await user.type(
      screen.getByLabelText(/short bio/i),
      'Organized roommate looking for calm weekday nights near Hoover Library.',
    );
    await user.click(screen.getByRole('button', { name: /continue/i }));

    // 2. Step 2: Sleep Schedule
    expect(await screen.findByText(/step 2 of 6/i)).toBeInTheDocument();
    const nightOwlRadio = screen.getByRole('radio', { name: /night owl/i });
    const lightSensitiveCheckbox = screen.getByRole('checkbox', {
      name: /sensitive to lights or alarms/i,
    });
    await user.click(nightOwlRadio);
    await user.click(lightSensitiveCheckbox);
    await expectNoA11yViolations(container);
    await user.click(screen.getByRole('button', { name: /continue/i }));

    // Step 3: Cleanliness
    expect(await screen.findByText(/step 3 of 6/i)).toBeInTheDocument();
    const cleanlinessFour = screen.getByRole('radio', { name: /4\s*[-–]\s*tidy/i });
    await user.click(cleanlinessFour);
    await user.click(screen.getByRole('button', { name: /continue/i }));

    // Step 4: Noise & Guests + Back retention check
    expect(await screen.findByText(/step 4 of 6/i)).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: /quiet/i }));
    await user.click(screen.getByRole('radio', { name: /rarely/i }));

    await user.click(screen.getByRole('button', { name: /back/i }));
    expect(await screen.findByText(/step 3 of 6/i)).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /4\s*[-–]\s*tidy/i })).toBeChecked();

    await user.click(screen.getByRole('button', { name: /back/i }));
    expect(await screen.findByText(/step 2 of 6/i)).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /night owl/i })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /sensitive to lights or alarms/i })).toBeChecked();

    await user.click(screen.getByRole('button', { name: /continue/i }));
    await user.click(screen.getByRole('button', { name: /continue/i }));
    expect(await screen.findByText(/step 4 of 6/i)).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /quiet/i })).toBeChecked();
    expect(screen.getByRole('radio', { name: /rarely/i })).toBeChecked();
    await user.click(screen.getByRole('button', { name: /continue/i }));

    // 3. Step 5: Preferred Etown Residences (max 3 + No preference)
    expect(await screen.findByText(/step 5 of 6/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /vera hackman apartments/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /schreiber quadrangle/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /continue/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/select at least one/i);

    const myerBtn = screen.getByRole('button', { name: /myer residence hall/i });
    const foundersBtn = screen.getByRole('button', { name: /founders residence hall/i });
    const schlosserBtn = screen.getByRole('button', { name: /schlosser residence hall/i });
    const brinserBtn = screen.getByRole('button', { name: /brinser residence hall/i });
    const noPrefBtn = screen.getByRole('button', { name: /open \/ no preference/i });

    await user.click(myerBtn);
    await user.click(foundersBtn);
    await user.click(schlosserBtn);
    expect(myerBtn).toHaveAttribute('aria-pressed', 'true');
    expect(brinserBtn).toBeDisabled();

    await user.click(noPrefBtn);
    expect(noPrefBtn).toHaveAttribute('aria-pressed', 'true');
    expect(myerBtn).toHaveAttribute('aria-pressed', 'false');

    await user.click(myerBtn);
    await user.click(foundersBtn);
    expect(myerBtn).toHaveAttribute('aria-pressed', 'true');
    expect(foundersBtn).toHaveAttribute('aria-pressed', 'true');
    await expectNoA11yViolations(container);

    await user.click(screen.getByRole('button', { name: /continue/i }));

    // 4. Step 6: Compatibility weights & finish
    expect(await screen.findByText(/step 6 of 6/i)).toBeInTheDocument();
    const sleepSlider = screen.getByRole('slider', { name: /sleep schedule priority/i });
    expect(sleepSlider).toHaveAttribute('aria-describedby');
    await user.click(screen.getByRole('button', { name: /sleep & quiet first/i }));
    expect(sleepSlider).toHaveValue('45');
    expect(screen.getByText('45%')).toBeInTheDocument();
    await expectNoA11yViolations(container);

    await user.click(screen.getByRole('button', { name: /finish & find roommates/i }));

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/discover');
    });

    const saved = await repos.profile.getCurrentStudent();
    expect(saved?.onboardingCompleted).toBe(true);
    expect(saved?.fullName).toBe('Jordan Jay');
    expect(saved?.academicYear).toBe('sophomore');
    expect(saved?.major).toBe('Data Science');
    expect(saved?.habits.sleepSchedule).toBe('night-owl');
    expect(saved?.habits.lightAndAlarmSensitive).toBe(true);
    expect(saved?.habits.cleanliness).toBe(4);
    expect(saved?.habits.noiseLevel).toBe('quiet');
    expect(saved?.habits.guestsPolicy).toBe('rarely');
    expect(saved?.habits.preferredResidences).toEqual(['myer', 'founders']);
  });

  it('redirects away from /onboarding if the student already completed onboarding', async () => {
    const repos = createMockRepositories({ storage: null });

    render(
      <SessionProvider repositories={repos} initialStudent={RETURNING_STUDENT_PROFILE}>
        <OnboardingScreen />
      </SessionProvider>,
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/discover');
    });
  });
});
