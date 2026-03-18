import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Voiceover Artist Screening",
  description: "Candidate screening round for a voiceover artist role."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
