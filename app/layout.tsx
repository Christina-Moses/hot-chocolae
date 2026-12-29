import type { Metadata, Viewport } from "next";
import { Nunito, Pixelify_Sans } from "next/font/google";
import { PALETTE } from "@/lib/palette";
import "./globals.css";

const pixelify = Pixelify_Sans({ variable: "--font-pixelify", subsets: ["latin"] });
const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Hot Chocolae: Hold the T(ea)",
  description:
    "A cozy pixel-art Christmas village game about finding the perfect gift without spilling the surprise.",
  manifest: "/app-info.json",
  appleWebApp: { title: "Hot Chocolae" },
};

export const viewport: Viewport = {
  themeColor: PALETTE.cocoa,
  // Keeps the chat box above a phone's keyboard.
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${pixelify.variable} ${nunito.variable} h-full antialiased`}>
      <body className="h-full">{children}</body>
    </html>
  );
}
