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
      className="border-etown-blue/20 bg-canvas rounded-xl border p-4"
    >
      <div className="flex items-center gap-2">
        <Sparkles className="text-etown-blue h-4 w-4" aria-hidden="true" />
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
            className="border-etown-blue/30 bg-surface text-etown-navy hover:bg-etown-blue/10 focus-visible:outline-etown-blue rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors focus-visible:outline-2"
          >
            {prompt}
          </button>
        ))}
      </div>
    </section>
  );
}
