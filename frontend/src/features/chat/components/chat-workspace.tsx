'use client';

import { useRef } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Card, EmptyState, Skeleton } from '@/shared/ui';
import { useMatchChat } from '../hooks/use-match-chat';
import { ChatComposer } from './chat-composer';
import { ChatHeader } from './chat-header';
import { ChatLockedState } from './chat-locked-state';
import { ChatMessageList } from './chat-message-list';
import { PeerProfileModal } from './peer-profile-modal';
import { UnmatchConfirmModal } from './unmatch-confirm-modal';

export interface ChatWorkspaceProps {
  matchId: string;
}

function ChatLoadingSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading roommate conversation" className="space-y-4">
      <Card className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <Skeleton className="h-12 w-12 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <Skeleton className="h-9 w-28 rounded-lg" />
      </Card>
      <Card className="space-y-3">
        <Skeleton className="h-14 w-64 rounded-2xl" />
        <Skeleton className="ml-auto h-14 w-64 rounded-2xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
      </Card>
    </div>
  );
}

export function ChatWorkspace({ matchId }: ChatWorkspaceProps) {
  const composerInputRef = useRef<HTMLTextAreaElement | null>(null);
  const {
    status,
    currentStudentId,
    match,
    messages,
    deniedReason,
    loadError,
    draft,
    composerError,
    isProfileModalOpen,
    isUnmatchModalOpen,
    isUnmatching,
    unmatchError,
    retryLoad,
    handleDraftChange,
    selectIcebreaker,
    sendMessage,
    retryMessage,
    openProfileModal,
    closeProfileModal,
    openUnmatchModal,
    closeUnmatchModal,
    confirmUnmatch,
  } = useMatchChat(matchId);

  function handleSelectIcebreaker(prompt: string) {
    selectIcebreaker(prompt);
    composerInputRef.current?.focus();
  }

  return (
    <section aria-label="Roommate chat" className="space-y-4">
      {status === 'loading' ? <ChatLoadingSkeleton /> : null}

      {status === 'error' ? (
        <EmptyState
          title="Couldn't load conversation"
          description={loadError ?? 'We hit a temporary problem loading your roommate messages.'}
          icon={<AlertTriangle className="text-etown-red h-8 w-8" aria-hidden="true" />}
          actionLabel="Try again"
          onAction={retryLoad}
        />
      ) : null}

      {status === 'locked' ? <ChatLockedState reason={deniedReason} /> : null}

      {status === 'ready' && match ? (
        <>
          <ChatHeader
            match={match}
            onOpenProfile={openProfileModal}
            onOpenUnmatch={openUnmatchModal}
          />

          <Card className="space-y-4">
            <ChatMessageList
              match={match}
              messages={messages}
              currentStudentId={currentStudentId}
              onSelectIcebreaker={handleSelectIcebreaker}
              onRetryMessage={retryMessage}
            />

            <ChatComposer
              peerName={match.peer.fullName}
              value={draft}
              error={composerError}
              inputRef={composerInputRef}
              onChange={handleDraftChange}
              onSubmit={() => {
                sendMessage();
              }}
            />
          </Card>

          <PeerProfileModal match={match} isOpen={isProfileModalOpen} onClose={closeProfileModal} />

          <UnmatchConfirmModal
            peerName={match.peer.fullName}
            isOpen={isUnmatchModalOpen}
            isSubmitting={isUnmatching}
            error={unmatchError}
            onClose={closeUnmatchModal}
            onConfirm={() => void confirmUnmatch()}
          />
        </>
      ) : null}
    </section>
  );
}
