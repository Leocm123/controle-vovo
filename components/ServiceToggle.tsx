"use client";

import ServiceChip from "./ServiceChip";
import type { Service } from "@/lib/queries";

type Props = {
  service: Service;
  present: boolean;
  onToggle: () => void;
};

/** Botão grande para marcar/desmarcar um serviço num dia. */
export default function ServiceToggle({ service, present, onToggle }: Props) {
  return (
    <button
      type="button"
      aria-pressed={present}
      onClick={onToggle}
      className={`flex h-16 w-full items-center gap-3 rounded-[14px] px-3.5 text-left ${
        present ? "text-white" : "border-2 border-border-strong bg-surface text-foreground"
      }`}
      style={present ? { backgroundColor: service.color } : undefined}
    >
      <ServiceChip name={service.name} color={service.color} size="lg" inverted={present} />
      <span className="flex flex-1 flex-col">
        <span className="text-[1.1875rem] font-bold">{service.name}</span>
        <span className={`text-[0.9375rem] ${present ? "" : "text-muted"}`}>
          {present ? "veio neste dia" : "toque para marcar"}
        </span>
      </span>
      {present ? (
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M7.5 12.5l3 3 6-6.5" />
        </svg>
      ) : (
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-muted" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 7.5v9M7.5 12h9" />
        </svg>
      )}
    </button>
  );
}
