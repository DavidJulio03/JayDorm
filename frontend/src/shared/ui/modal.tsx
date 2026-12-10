'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { MATCH_POP } from '@/shared/motion';
import { cn } from '@/shared/utils/cn';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
}

export function Modal({ isOpen, onClose, title, children, className }: ModalProps) {
  const titleId = useId();
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            data-testid="modal-backdrop"
            aria-hidden="true"
            onClick={onClose}
            className="bg-etown-navy/50 fixed inset-0 backdrop-blur-xs"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={MATCH_POP.initial}
            animate={MATCH_POP.animate}
            exit={MATCH_POP.exit}
            transition={MATCH_POP.transition}
            className={cn(
              'border-etown-gray/60 bg-surface relative z-10 w-full max-w-lg rounded-2xl border p-6 shadow-xl',
              className,
            )}
          >
            <div className="flex items-start justify-between gap-4">
              <h2 id={titleId} className="font-display text-etown-navy text-xl font-bold">
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="text-ink-muted hover:bg-canvas hover:text-etown-navy focus-visible:outline-etown-blue inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors focus-visible:outline-2"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-4">{children}</div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
