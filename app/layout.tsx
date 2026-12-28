import type { Metadata } from "next";
import "./globals.css";
// Test
export const metadata: Metadata = {
  title: "दैनिक हिसाब",
  description: "Daily Business Register",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ne">
      <body>{children}</body>
    </html>
  );
}
