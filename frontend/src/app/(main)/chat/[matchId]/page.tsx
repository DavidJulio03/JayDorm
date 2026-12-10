import type { Metadata } from 'next';
import { ChatWorkspace } from '@/features/chat';

export const metadata: Metadata = {
  title: 'Roommate Chat | JayDorm',
  description: 'Message your verified Elizabethtown College mutual roommate match.',
};

export default async function ChatPage({ params }: { params: Promise<{ matchId: string }> }) {
  const { matchId } = await params;
  return <ChatWorkspace matchId={matchId} />;
}
