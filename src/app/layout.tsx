
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kapesh Auto Garage | Professional Vehicle Care",
  description:
    "Professional vehicle servicing, maintenance and repairs at Kapesh Auto Garage.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
