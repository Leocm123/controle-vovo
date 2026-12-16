"use client";

import { useCallback, useEffect, useState } from "react";
import MonthSwitcher from "@/components/MonthSwitcher";
import ErrorNotice from "@/components/ErrorNotice";
import ServiceChip from "@/components/ServiceChip";
import {
  Service,
  Entry,
  Settings,
  getServices,
  getMonthEntries,
  getSettings,
  servicesForMonth,
} from "@/lib/queries";
import { formatBRL, monthLabel, plural } from "@/lib/format";

export default function DashboardPage() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  const [services, setServices] = useState<Service[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, e, cfg] = await Promise.all([
        getServices(),
        getMonthEntries(year, month),
        getSettings(),
      ]);
      setServices(s);
      setEntries(e);
      setSettings(cfg);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [year, month]);

  useEffect(() => {
    load();
  }, [load]);

  // Serviços que não são mais usados entram só nos meses em que têm dias.
  const perService = servicesForMonth(services, entries).map((s) => {
    const dias = entries.filter((e) => e.service_id === s.id).length;
    const subtotal = dias * Number(s.daily_value);
    return { service: s, dias, subtotal };
  });

  const total = perService.reduce((sum, r) => sum + r.subtotal, 0);
  const numPeople = settings?.num_people ?? 4;
  const perPerson = numPeople > 0 ? total / numPeople : total;

  const monthIndex = year * 12 + month;
  const todayIndex = today.getFullYear() * 12 + today.getMonth();
  const subtitle =
    monthIndex === todayIndex
      ? `até hoje, dia ${today.getDate()}`
      : monthIndex < todayIndex
        ? "mês encerrado"
        : "mês que ainda não começou";

  async function shareSummary() {
    const lines = [
      `Controle Vovô — ${monthLabel(year, month)}`,
      "",
      ...perService.map(
        (r) =>
          `${r.service.name}: ${plural(r.dias, "dia", "dias")} × ${formatBRL(Number(r.service.daily_value))} = ${formatBRL(r.subtotal)}`
      ),
      "",
      `Total do mês: ${formatBRL(total)}`,
      `Cada pessoa paga: ${formatBRL(perPerson)} (dividido por ${numPeople})`,
    ];
    const text = lines.join("\n");

    // No celular abre a lista de apps (WhatsApp, etc.); no computador, o WhatsApp Web.
    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  }

  return (
    <div className="flex flex-col gap-3.5">
      <MonthSwitcher
        year={year}
        month={month}
        subtitle={subtitle}
        onChange={(y, m) => {
          setYear(y);
          setMonth(m);
        }}
      />

      {error && <ErrorNotice message={error} />}

      {loading ? (
        <p className="py-16 text-center text-muted">Carregando…</p>
      ) : (
        <>
          {/* A resposta principal primeiro */}
          <section className="rounded-[20px] bg-primary px-5 pb-[22px] pt-5 text-center text-white">
            <p className="text-[1.125rem]">Cada pessoa paga</p>
            <p className="mb-1.5 mt-1 font-serif text-[3.5rem] font-semibold leading-[1.1]">
              {formatBRL(perPerson)}
            </p>
            <p className="text-base">
              {formatBRL(total)} dividido entre {plural(numPeople, "pessoa", "pessoas")}
            </p>
          </section>

          <section className="rounded-[20px] border border-border bg-surface px-4 pb-1.5 pt-4">
            <h2 className="mb-1 font-serif text-[1.25rem] font-semibold">
              Como chegamos nesse valor
            </h2>

            {perService.map(({ service, dias, subtotal }, i) => (
              <div
                key={service.id}
                className={`flex items-center gap-3 py-3.5 ${
                  i === perService.length - 1
                    ? "border-b-[1.5px] border-foreground"
                    : "border-b-[1.5px] border-dashed border-[#e0d3bc]"
                }`}
              >
                <ServiceChip name={service.name} color={service.color} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="text-[1.125rem] font-bold">{service.name}</p>
                  <p className="text-[0.9375rem] text-muted">
                    {plural(dias, "dia", "dias")} × {formatBRL(Number(service.daily_value))}
                  </p>
                </div>
                <p className="font-serif text-[1.375rem] font-semibold">{formatBRL(subtotal)}</p>
              </div>
            ))}

            {perService.length === 0 && (
              <p className="py-4 text-muted">Nenhum serviço cadastrado. Adicione em Ajustes.</p>
            )}

            <div className="flex items-baseline justify-between py-3">
              <span className="text-[1.125rem] font-bold">Total do mês</span>
              <span className="font-serif text-[1.625rem] font-semibold">{formatBRL(total)}</span>
            </div>
          </section>

          <button
            type="button"
            onClick={shareSummary}
            className="flex h-14 items-center justify-center gap-2.5 rounded-[14px] border-2 border-foreground text-[1.125rem] font-bold active:bg-tint"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 15V3M7.5 7.5L12 3l4.5 4.5" />
              <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
            </svg>
            Enviar resumo para a família
          </button>
        </>
      )}
    </div>
  );
}
