"use client";

import { usePathname } from "next/navigation";

const LABELS: Record<string, string> = {
  "/": "Agenda",
  "/dashboard": "Resumo",
  "/configuracoes": "Ajustes",
};

export default function AppHeader() {
  const pathname = usePathname();

  return (
    <header className="mx-auto w-full max-w-2xl px-5 pt-5">
      <div className="flex items-baseline justify-between gap-3">
        <h1 className="whitespace-nowrap font-serif text-[1.75rem] font-semibold tracking-[-0.01em]">
          Controle Vovô
        </h1>
        <span className="text-[0.9375rem] text-muted">{LABELS[pathname] ?? ""}</span>
      </div>
    </header>
  );
}
