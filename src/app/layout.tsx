// ============================================================
// WealthOS — Root Layout (Clean, no sidebar)
// ============================================================

import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { PortfolioProvider } from '@/lib/store';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'WealthOS — Personal Finance Dashboard',
  description:
    'Track your net worth, SIP performance, and get AI-powered portfolio insights. Built for Indian investors.',
  keywords: ['personal finance', 'SIP tracker', 'mutual funds', 'portfolio', 'net worth', 'Indian investor'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body
        className="min-h-screen antialiased"
        style={{
          fontFamily: 'var(--font-inter), sans-serif',
        }}
      >
        <PortfolioProvider>
          <main className="min-h-screen">
            <div className="max-w-[1200px] mx-auto px-4 md:px-6">
              {children}
            </div>
          </main>
        </PortfolioProvider>
      </body>
    </html>
  );
}
