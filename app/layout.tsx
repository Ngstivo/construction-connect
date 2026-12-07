import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Construction Connect',
  description:
    'Place de marché française de mise en relation pour la construction et la rénovation.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
