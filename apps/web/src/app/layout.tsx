import './globals.css';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'NOVA — Your world, connected', description: 'A modern social space.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
