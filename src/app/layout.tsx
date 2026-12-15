import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Keyloria Kingdom · Typing, math and spelling adventure for kids",
  description:
    "A free pixel-art adventure for kids and classrooms: typing, math and spelling in one game with Secret Picture student login.",
  icons: {
    icon: "/icon.png",
    apple: "/icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preload" href="/fonts/jersey10.woff" as="font" type="font/woff" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/pressstart2p.woff" as="font" type="font/woff" crossOrigin="anonymous" />
      </head>
      <body className="min-h-full bg-background text-foreground">{children}</body>
    </html>
  );
}
