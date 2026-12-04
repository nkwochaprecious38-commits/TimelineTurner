import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'TimelineTuner | No-code AI timeline analytics and prediction for agencies', template: '%s | TimelineTuner' },
  description: 'TimelineTuner helps agencies analyse project timelines, forecast delivery dates with Monte Carlo simulation and find faster, lower-risk plans — no code required.',
  icons: { icon: '/logo-icon.png' },
};
export const viewport: Viewport = { themeColor: '#112237', width: 'device-width', initialScale: 1 };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
