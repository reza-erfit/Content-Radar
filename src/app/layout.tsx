import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Reza Content Radar",
  description: "Private daily content intelligence dashboard."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="radial-bg font-sans antialiased">{children}</body>
    </html>
  );
}
