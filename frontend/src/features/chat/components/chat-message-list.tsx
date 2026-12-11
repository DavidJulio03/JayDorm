import { motion } from 'motion/react';
import type { MutualMatch } from '@/domain/match';
import { Button } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';
import type { UiChatMessage } from '../types';
import { formatMessageTime, getPeerFirstName } from '../utils/chat-formatters';
import { IcebreakerBar } from './icebreaker-bar';

export interface ChatMessageListProps {
  match: MutualMatch;
  messages: readonly UiChatMessage[];
  currentStudentId: string;
  onSelectIcebreaker: (prompt: string) => void;
  onRetryMessage: (tempId: string) => void;
}

export function ChatMessageList({
  match,
  messages,
  currentStudentId,
  onSelectIcebreaker,
  onRetryMessage,
}: ChatMessageListProps) {
  const peerFirstName = getPeerFirstName(match.peer.fullName);

  return (
    <div
      role="log"
      aria-label={`Messages with ${match.peer.fullName}`}
      aria-live="polite"
      className="min-h-72 space-y-4"
    >
      {messages.length === 0 ? (
        <div className="space-y-4 py-4">
          <p className="text-ink-muted text-sm">
            You and <span className="text-etown-navy font-semibold">{peerFirstName}</span> matched!
            Say hello to coordinate dorm plans for next semester.
          </p>
          <IcebreakerBar match={match} onSelectIcebreaker={onSelectIcebreaker} />
        </div>
      ) : (
        <ol className="space-y-3">
          {messages.map((message) => {
            const isOwn = message.senderId === currentStudentId;
            const timeLabel = formatMessageTime(message.createdAt);

            return (
              <motion.li
                key={message.clientTempId ?? message.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn('flex flex-col', isOwn ? 'items-end' : 'items-start')}
              >
                <div
                  className={cn(
                    'max-w-md rounded-2xl px-4 py-2.5 text-sm shadow-xs',
                    isOwn
                      ? 'bg-etown-blue rounded-br-md border border-white/15 text-white shadow-[0_6px_18px_rgba(29,94,214,0.28)]'
                      : 'glass-surface text-ink rounded-bl-md',
                  )}
                >
                  <p className="whitespace-pre-wrap">{message.body}</p>
                </div>

                <div className="mt-1 flex items-center gap-2 px-1">
                  {timeLabel ? <span className="text-ink-muted text-xs">{timeLabel}</span> : null}
                  {message.deliveryStatus === 'sending' ? (
                    <span className="text-ink-muted text-xs">Sending...</span>
                  ) : null}
                  {message.deliveryStatus === 'failed' && message.clientTempId ? (
                    <div className="flex items-center gap-2">
                      <span role="alert" className="text-etown-red text-xs font-medium">
                        Failed to send
                      </span>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => onRetryMessage(message.clientTempId!)}
                      >
                        Retry
                      </Button>
                    </div>
                  ) : null}
                </div>
              </motion.li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
