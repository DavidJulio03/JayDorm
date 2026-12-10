import { Button, Modal } from '@/shared/ui';

export interface UnmatchConfirmModalProps {
  peerName: string;
  isOpen: boolean;
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function UnmatchConfirmModal({
  peerName,
  isOpen,
  isSubmitting,
  error,
  onClose,
  onConfirm,
}: UnmatchConfirmModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Unmatch with ${peerName}?`}>
      <div className="space-y-4">
        <p className="text-ink-muted text-sm">
          Unmatching closes this conversation immediately and removes{' '}
          <span className="text-etown-navy font-semibold">{peerName}</span> from your Matches list.
          Neither student will be able to send messages unless you match again later.
        </p>

        {error ? (
          <p role="alert" className="text-etown-red text-xs font-medium">
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap justify-end gap-2.5 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button variant="danger" isLoading={isSubmitting} onClick={onConfirm}>
            Confirm Unmatch
          </Button>
        </div>
      </div>
    </Modal>
  );
}
