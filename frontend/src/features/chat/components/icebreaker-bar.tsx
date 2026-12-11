import { Sparkles } from 'lucide-react';
import { buildChatIcebreakers, type MutualMatch } from '@/domain/match';
import { getPeerFirstName } from '../utils/chat-formatters';

export interface IcebreakerBarProps {
  match: MutualMatch;
  onSelectIcebreaker: (prompt: string) => void;
}

export function IcebreakerBar({ match, onSelectIcebreaker }: IcebreakerBarProps) {
  const firstName = getPeerFirstName(match.peer.fullName);
  const prompts = buildChatIcebreakers(match.sharedHighlights, firstName);

  return (
    <section
      aria-label="Suggested icebreakers"
      className="glass-surface border-jay-sky/25 rounded-2xl p-4 sm:p-5"
    >
      <div className="flex items-center gap-2">
        <Sparkles className="text-jay-sky h-4 w-4" aria-hidden="true" />
        <h2 className="font-display text-etown-navy text-sm font-bold">Break the ice</h2>
      </div>
      <p className="text-ink-muted mt-1 text-xs">
        Pick a conversation starter based on your shared Etown preferences:
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {prompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => onSelectIcebreaker(prompt)}
            className="text-etown-navy hover:border-jay-sky/40 hover:bg-etown-blue/20 focus-visible:outline-jay-sky rounded-2xl border border-white/12 bg-white/[0.05] px-3.5 py-2.5 text-left text-xs font-medium transition-colors focus-visible:outline-2"
          >
            {prompt}
          </button>
        ))}
      </div>
    </section>
  );
}
