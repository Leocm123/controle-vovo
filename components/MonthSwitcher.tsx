"use client";

import { monthLabel, monthName } from "@/lib/format";

type Props = {
  year: number;
  month: number; // 0-11
  onChange: (year: number, month: number) => void;
  /**
   * Sem subtítulo: mês em destaque e o ano embaixo (Agenda).
   * Com subtítulo: "Mês de ano" e o texto embaixo (Resumo).
   */
  subtitle?: string;
};

const ARROW_BUTTON =
  "flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-[1.5px] border-border-strong bg-surface text-foreground active:bg-tint";

export default function MonthSwitcher({ year, month, onChange, subtitle }: Props) {
  function shift(delta: number) {
    const d = new Date(year, month + delta, 1);
    onChange(d.getFullYear(), d.getMonth());
  }

  return (
    <div className="flex items-center justify-between gap-2">
      <button type="button" onClick={() => shift(-1)} aria-label="Mês anterior" className={ARROW_BUTTON}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>

      <div className="text-center" aria-live="polite">
        {subtitle === undefined ? (
          <>
            <div className="font-serif text-[2rem] font-medium leading-[1.05]">{monthName(month)}</div>
            <div className="text-base text-muted">{year}</div>
          </>
        ) : (
          <>
            <div className="font-serif text-[1.5rem] font-medium leading-[1.1]">{monthLabel(year, month)}</div>
            <div className="text-[0.9375rem] text-muted">{subtitle}</div>
          </>
        )}
      </div>

      <button type="button" onClick={() => shift(1)} aria-label="Próximo mês" className={ARROW_BUTTON}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}
