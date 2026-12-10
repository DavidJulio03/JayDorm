import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import { SessionProvider } from '@/lib/session';
import { MotionProvider } from '@/shared/motion/motion-provider';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-plus-jakarta-sans',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'JayDorm | Elizabethtown College Roommate Matching',
  description:
    'Find your compatible Elizabethtown College roommate through verified @etown.edu living preferences and mutual-match messaging.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${plusJakartaSans.variable} ${inter.variable}`}>
      <body className="bg-canvas text-ink min-h-screen font-sans antialiased">
        <SessionProvider>
          <MotionProvider>{children}</MotionProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
