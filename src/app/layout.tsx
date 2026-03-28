import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FlipBoard (Vanilla CSS/React)',
  description: 'A hardware-accelerated 3D split-flap display clone',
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
