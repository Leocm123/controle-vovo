import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Fraunces } from "next/font/google";
import "./globals.css";
import AppHeader from "@/components/AppHeader";
import BottomNav from "@/components/BottomNav";

// Atkinson Hyperlegible foi desenhada para leitura fácil por quem enxerga pouco.
const atkinson = Atkinson_Hyperlegible({
  variable: "--font-atkinson",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Controle Vovô",
  description: "Agenda e controle de gastos com Cuidadora e Fisioterapia",
};

export const viewport: Viewport = {
  themeColor: "#f6f0e4",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${atkinson.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <AppHeader />

        {/* pb-32 garante espaço para a navegação fixa inferior */}
        <main className="mx-auto w-full max-w-2xl flex-1 px-5 pb-32 pt-3.5">
          {children}
        </main>

        <BottomNav />
      </body>
    </html>
  );
}
