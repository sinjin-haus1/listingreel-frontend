import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ListingReel - AI Property Videos',
  description: 'AI-powered property video generator for real estate agents',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
