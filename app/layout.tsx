import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = { title: 'CyberSentinel AI | Security Operations', description: 'Multi-agent cyber threat detection, investigation and response.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
