import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Button, Input, Modal, Select } from '@/shared/ui';
import { expectNoA11yViolations } from '../setup/a11y';

function ModalHarness() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <Button onClick={() => setIsOpen(true)}>Open profile details</Button>
      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Roommate Compatibility Details"
      >
        <p>Both prefer quiet study hours after 10 PM in Myer Hall.</p>
      </Modal>
    </div>
  );
}

describe('shared/ui forms and Modal accessibility', () => {
  it('links Input label, hint, and error alert via aria-describedby and allows typing', async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(
      <Input
        id="etown-email"
        label="Elizabethtown Email"
        hint="Must end in @etown.edu"
        placeholder="name@etown.edu"
      />,
    );

    const input = screen.getByLabelText(/elizabethtown email/i);
    await user.type(input, 'maya@etown.edu');
    expect(input).toHaveValue('maya@etown.edu');
    expect(screen.getByText(/must end in @etown\.edu/i)).toBeInTheDocument();
    await expectNoA11yViolations(container);

    rerender(
      <Input
        id="etown-email"
        label="Elizabethtown Email"
        error="Only @etown.edu addresses are allowed"
      />,
    );

    const invalidInput = screen.getByLabelText(/elizabethtown email/i);
    expect(invalidInput).toHaveAttribute('aria-invalid', 'true');
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent(/only @etown\.edu addresses are allowed/i);
    expect(invalidInput).toHaveAttribute('aria-describedby', expect.stringContaining(alert.id));
    await expectNoA11yViolations(container);
  });

  it('renders Select with accessible label, selection updates, and error alert', async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(
      <Select
        id="dorm-select"
        label="Preferred Residence"
        options={[
          { value: 'myer', label: 'Myer Residence Hall' },
          { value: 'founders', label: 'Founders Residence Hall' },
        ]}
      />,
    );

    const select = screen.getByLabelText(/preferred residence/i);
    await user.selectOptions(select, 'founders');
    expect(select).toHaveValue('founders');
    await expectNoA11yViolations(container);

    rerender(
      <Select
        id="dorm-select"
        label="Preferred Residence"
        error="Select a preferred hall"
        options={[{ value: 'myer', label: 'Myer Residence Hall' }]}
      />,
    );
    expect(screen.getByLabelText(/preferred residence/i)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent(/select a preferred hall/i);
  });

  it('opens Modal, closes via Escape/backdrop/button, restores focus, and passes a11y', async () => {
    const user = userEvent.setup();
    const { container } = render(<ModalHarness />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    const trigger = screen.getByRole('button', { name: /open profile details/i });
    await user.click(trigger);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleName('Roommate Compatibility Details');
    await expectNoA11yViolations(container);

    // Close via Escape and verify focus returns to trigger
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();

    // Open again and close via close button
    await user.click(trigger);
    await user.click(screen.getByRole('button', { name: /close dialog/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();

    // Open again and close via backdrop click
    await user.click(trigger);
    await user.click(screen.getByTestId('modal-backdrop'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
