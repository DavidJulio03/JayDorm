import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  MessageSquareHeart,
  Moon,
  ShieldCheck,
  Sparkles,
  Volume2,
} from 'lucide-react';

const COMPATIBILITY_PILLARS = [
  {
    title: 'Sleep Schedule',
    description: 'Match early birds with early birds and night owls with night owls.',
    icon: Moon,
  },
  {
    title: 'Cleanliness',
    description: 'Align daily tidiness expectations before sharing common spaces.',
    icon: Sparkles,
  },
  {
    title: 'Noise & Guests',
    description: 'Compare study-quiet preferences and weekend guest habits.',
    icon: Volume2,
  },
  {
    title: 'Etown Residence',
    description: 'Prioritize Myer, Founders, Schlosser, Vera Hackman, or The Quads.',
    icon: Building2,
  },
] as const;

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-4 py-12 sm:px-6 sm:py-16">
      <div className="glass-panel max-w-3xl space-y-6 rounded-3xl p-7 sm:p-10">
        <span className="border-jay-sky/40 bg-jay-sky/20 text-etown-navy inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold">
          <ShieldCheck className="text-jay-sky h-4 w-4 shrink-0" aria-hidden="true" />
          Verified @etown.edu Students Only
        </span>

        <h1 className="font-display text-etown-navy text-4xl font-extrabold tracking-tight sm:text-5xl">
          JayDorm — Find Your Compatible Elizabethtown College Roommate
        </h1>

        <p className="text-ink-muted text-lg leading-relaxed">
          Swipe through verified Blue Jays ranked by real living compatibility across sleep,
          cleanliness, noise, and campus residence preferences. Chat unlocks only after a mutual
          match.
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <Link
            href="/login"
            className="bg-etown-blue hover:bg-etown-blue-hover focus-visible:outline-jay-sky inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-6 py-3.5 text-base font-semibold whitespace-nowrap text-white shadow-[0_8px_24px_rgba(29,94,214,0.34)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 [&>svg]:shrink-0"
          >
            Get Started
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <span className="glass-surface text-etown-navy inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium [&>svg]:shrink-0">
            <MessageSquareHeart className="text-jay-sky h-4 w-4" aria-hidden="true" />
            Mutual match required before messaging
          </span>
        </div>
      </div>

      <section aria-label="Compatibility dimensions" className="mt-10 grid gap-4 sm:grid-cols-2">
        {COMPATIBILITY_PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <article
              key={pillar.title}
              className="glass-panel rounded-3xl p-5 transition-colors hover:border-white/20 sm:p-6"
            >
              <div className="flex items-center gap-3">
                <span className="bg-etown-blue/20 text-jay-sky inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="font-display text-etown-navy text-lg font-bold">{pillar.title}</h2>
              </div>
              <p className="text-ink-muted mt-2.5 text-sm leading-relaxed">{pillar.description}</p>
            </article>
          );
        })}
      </section>
    </main>
  );
}
