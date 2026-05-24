import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wardrober",
  description: "Virtual wardrobe and outfit management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
