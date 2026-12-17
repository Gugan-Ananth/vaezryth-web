import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const bebas = localFont({ src: "./bebas.woff2", weight: "400" });

const script = localFont({
  src: "./calligraffitti.woff2",
  weight: "400",
  variable: "--script",
});

const greeting = localFont({
  src: "./zeyada.woff2",
  weight: "400",
  variable: "--zeyada",
});

const spectral = localFont({
  src: "./spectral.woff2",
  weight: "400",
  variable: "--spectral",
  preload: false,
});

export const metadata: Metadata = {
  title: "Study Hall | Vaezryth",
  description: "Start a focus session and leave yourself a note for next time.",
  icons: { icon: "/cat.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bebas.className} ${script.variable} ${greeting.variable} ${spectral.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
