import type { ChatMessage } from '@/domain/match';

export type ChatWorkspaceStatus = 'loading' | 'error' | 'locked' | 'ready';

export type MessageDeliveryStatus = 'sending' | 'sent' | 'failed';

export interface UiChatMessage extends ChatMessage {
  deliveryStatus: MessageDeliveryStatus;
  clientTempId?: string;
}
