import './globals.css';
import type { Metadata } from 'next';
import { ReactNode } from 'react';
import { ThemeProvider } from '../components/theme/ThemeProvider';
import { SiteHeader } from '../components/layout/SiteHeader';
import { SiteFooter } from '../components/layout/SiteFooter';
import { AssistantWidget } from '../components/assistant/AssistantWidget';
import { personal } from '../config/personal';

export const metadata: Metadata = {
  title: `${personal.name} | ${personal.role}`,
  description: `${personal.name} – ${personal.tagline}`,
  icons: [{ rel: 'icon', url: '/favicon.ico' }]
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-black text-gray-100 font-sans antialiased">
        <ThemeProvider>
          <div className="min-h-screen flex flex-col">
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
          </div>
          <AssistantWidget />
        </ThemeProvider>
      </body>
    </html>
  );
}
