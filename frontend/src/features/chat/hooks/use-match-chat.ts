'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  canOpenMatchChat,
  chatMessageBodySchema,
  type ChatAccessDeniedReason,
  type ChatMessage,
  type MutualMatch,
} from '@/domain/match';
import { useSession } from '@/lib/session';
import type { ChatWorkspaceStatus, MessageDeliveryStatus, UiChatMessage } from '../types';

interface ChatLoadState {
  key: string;
  match: MutualMatch | null;
  messages: UiChatMessage[];
  deniedReason: ChatAccessDeniedReason | null;
  error: string | null;
}

function resolveChatStatus(
  isLoading: boolean,
  error: string | null,
  deniedReason: ChatAccessDeniedReason | null,
  hasMatch: boolean,
): ChatWorkspaceStatus {
  if (isLoading) {
    return 'loading';
  }
  if (error) {
    return 'error';
  }
  if (deniedReason || !hasMatch) {
    return 'locked';
  }
  return 'ready';
}

function toUiMessages(messages: readonly ChatMessage[]): UiChatMessage[] {
  return messages.map((message) => ({ ...message, deliveryStatus: 'sent' }));
}

function createOptimisticMessage(
  matchId: string,
  senderId: string,
  body: string,
  tempId: string,
): UiChatMessage {
  return {
    id: tempId,
    clientTempId: tempId,
    matchId,
    senderId,
    body,
    createdAt: new Date().toISOString(),
    deliveryStatus: 'sending',
  };
}

function replaceOptimisticMessage(
  messages: readonly UiChatMessage[],
  tempId: string,
  persisted: ChatMessage,
): UiChatMessage[] {
  return messages.map((message) =>
    message.clientTempId === tempId
      ? { ...persisted, clientTempId: tempId, deliveryStatus: 'sent' }
      : message,
  );
}

function updateMessageDelivery(
  messages: readonly UiChatMessage[],
  tempId: string,
  status: MessageDeliveryStatus,
): UiChatMessage[] {
  return messages.map((message) =>
    message.clientTempId === tempId ? { ...message, deliveryStatus: status } : message,
  );
}

export function useMatchChat(matchId: string) {
  const { repositories, student } = useSession();
  const [reloadNonce, setReloadNonce] = useState(0);
  const [loadState, setLoadState] = useState<ChatLoadState>({
    key: '',
    match: null,
    messages: [],
    deniedReason: null,
    error: null,
  });

  const [draft, setDraft] = useState('');
  const [composerError, setComposerError] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isUnmatchModalOpen, setIsUnmatchModalOpen] = useState(false);
  const [isUnmatching, setIsUnmatching] = useState(false);
  const [unmatchError, setUnmatchError] = useState<string | null>(null);

  const requestKey = useMemo(
    () => JSON.stringify({ studentId: student?.id ?? null, matchId, reloadNonce }),
    [student?.id, matchId, reloadNonce],
  );

  useEffect(() => {
    if (!student) {
      return;
    }

    let cancelled = false;

    async function fetchConversation() {
      try {
        const result = await repositories.matchChat.getMessages(matchId);
        if (cancelled) {
          return;
        }
        if (!result.allowed) {
          setLoadState({
            key: requestKey,
            match: null,
            messages: [],
            deniedReason: result.reason,
            error: null,
          });
          return;
        }

        const access = canOpenMatchChat(result.match);
        if (!access.allowed) {
          setLoadState({
            key: requestKey,
            match: null,
            messages: [],
            deniedReason: access.reason,
            error: null,
          });
          return;
        }

        setLoadState({
          key: requestKey,
          match: result.match,
          messages: toUiMessages(result.messages),
          deniedReason: null,
          error: null,
        });
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error ? err.message : 'Unable to load this conversation right now.';
          setLoadState({
            key: requestKey,
            match: null,
            messages: [],
            deniedReason: null,
            error: message,
          });
        }
      }
    }

    void fetchConversation();
    return () => {
      cancelled = true;
    };
  }, [student, repositories, matchId, requestKey]);

  const isLoading = Boolean(student) && loadState.key !== requestKey;
  const match = isLoading ? null : loadState.match;
  const messages = isLoading ? [] : loadState.messages;
  const deniedReason = isLoading ? null : loadState.deniedReason;
  const loadError = isLoading ? null : loadState.error;
  const status = resolveChatStatus(isLoading, loadError, deniedReason, Boolean(match));

  const retryLoad = useCallback(() => {
    setReloadNonce((current) => current + 1);
  }, []);

  const deliverMessage = useCallback(
    async (tempId: string, body: string) => {
      try {
        const persisted = await repositories.matchChat.sendMessage(matchId, body);
        setLoadState((previous) => {
          if (previous.deniedReason || !previous.match) {
            return previous;
          }
          return {
            ...previous,
            match: { ...previous.match, lastMessagePreview: persisted.body, unreadCount: 0 },
            messages: replaceOptimisticMessage(previous.messages, tempId, persisted),
          };
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Message delivery failed. Please retry.';
        setSendError(message);
        setLoadState((previous) => ({
          ...previous,
          messages: updateMessageDelivery(previous.messages, tempId, 'failed'),
        }));
      }
    },
    [matchId, repositories],
  );

  const sendMessage = useCallback((): boolean => {
    if (!student || !match || deniedReason) {
      return false;
    }

    const parsed = chatMessageBodySchema.safeParse(draft);
    if (!parsed.success) {
      setComposerError(parsed.error.issues[0]?.message ?? 'Write a message before sending.');
      return false;
    }

    const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const optimistic = createOptimisticMessage(matchId, student.id, parsed.data, tempId);

    setComposerError(null);
    setSendError(null);
    setDraft('');
    setLoadState((previous) => ({
      ...previous,
      messages: [...previous.messages, optimistic],
    }));

    void deliverMessage(tempId, parsed.data);
    return true;
  }, [student, match, deniedReason, draft, matchId, deliverMessage]);

  const retryMessage = useCallback(
    (tempId: string) => {
      const failedMessage = loadState.messages.find((item) => item.clientTempId === tempId);
      if (!failedMessage || !match || deniedReason) {
        return;
      }
      setSendError(null);
      setLoadState((previous) => ({
        ...previous,
        messages: updateMessageDelivery(previous.messages, tempId, 'sending'),
      }));
      void deliverMessage(tempId, failedMessage.body);
    },
    [loadState.messages, match, deniedReason, deliverMessage],
  );

  const handleDraftChange = useCallback((nextValue: string) => {
    setDraft(nextValue);
    setComposerError(null);
  }, []);

  const selectIcebreaker = useCallback((prompt: string) => {
    setDraft(prompt);
    setComposerError(null);
  }, []);

  const confirmUnmatch = useCallback(async () => {
    if (isUnmatching) {
      return;
    }
    setIsUnmatching(true);
    setUnmatchError(null);
    try {
      await repositories.matchChat.unmatch(matchId);
      setIsUnmatchModalOpen(false);
      setIsProfileModalOpen(false);
      setLoadState({
        key: requestKey,
        match: null,
        messages: [],
        deniedReason: 'UNMATCHED',
        error: null,
      });
    } catch (err) {
      setUnmatchError(
        err instanceof Error ? err.message : 'Unable to unmatch right now. Please try again.',
      );
    } finally {
      setIsUnmatching(false);
    }
  }, [isUnmatching, repositories, matchId, requestKey]);

  return {
    status,
    currentStudentId: student?.id ?? '',
    match,
    messages,
    deniedReason: deniedReason ?? 'NOT_FOUND',
    loadError,
    draft,
    composerError,
    sendError,
    isProfileModalOpen,
    isUnmatchModalOpen,
    isUnmatching,
    unmatchError,
    retryLoad,
    handleDraftChange,
    selectIcebreaker,
    sendMessage,
    retryMessage,
    openProfileModal: () => setIsProfileModalOpen(true),
    closeProfileModal: () => setIsProfileModalOpen(false),
    openUnmatchModal: () => {
      setUnmatchError(null);
      setIsUnmatchModalOpen(true);
    },
    closeUnmatchModal: () => setIsUnmatchModalOpen(false),
    confirmUnmatch,
  };
}
