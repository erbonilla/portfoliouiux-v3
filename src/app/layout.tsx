// src/app/layout.tsx
import { Syne, Inter } from "next/font/google";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-syne",
  display: "swap",
});
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title:
    "Edgar Bonilla G. — UI/UX Designer · Accessible Health, Wellness, Fitness & Endurance",
  description:
    "UI/UX case studies in healthcare, wellness, fitness and endurance — Osteóplus, Atlan Performance, and more. Remote-ready, bilingual ES/EN, Costa Rica.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${syne.variable} ${inter.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
