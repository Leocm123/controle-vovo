"use client";

import { useCallback, useEffect, useState } from "react";
import MonthSwitcher from "@/components/MonthSwitcher";
import Calendar from "@/components/Calendar";
import ErrorNotice from "@/components/ErrorNotice";
import ServiceChip from "@/components/ServiceChip";
import ServiceToggle from "@/components/ServiceToggle";
import {
  Service,
  Entry,
  getServices,
  getMonthEntries,
  toggleEntry,
  servicesForMonth,
} from "@/lib/queries";
import { formatBRL, longDayLabel, monthName } from "@/lib/format";

export default function AgendaPage() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  const [services, setServices] = useState<Service[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, e] = await Promise.all([
        getServices(),
        getMonthEntries(year, month),
      ]);
      setServices(s);
      setEntries(e);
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

  function isPresent(serviceId: string, date: string): boolean {
    return entries.some((e) => e.service_id === serviceId && e.entry_date === date);
  }

  async function handleToggle(service: Service, date: string) {
    const present = isPresent(service.id, date);
    // Atualização otimista para resposta imediata.
    setEntries((prev) =>
      present
        ? prev.filter((e) => !(e.service_id === service.id && e.entry_date === date))
        : [
            ...prev,
            {
              id: `tmp-${service.id}-${date}`,
              service_id: service.id,
              entry_date: date,
              created_at: "",
            },
          ]
    );
    try {
      await toggleEntry(service.id, date, present);
    } catch (err) {
      console.error(err);
      alert("Não foi possível salvar. Verifique a internet e tente de novo.");
      load();
    }
  }

  // Inclui serviços que não são mais usados, se tiverem dias neste mês.
  const monthServices = servicesForMonth(services, entries);

  // No painel do dia: os serviços em uso e os antigos já marcados naquele dia.
  const dayServices = selectedDate
    ? services.filter((s) => s.active || isPresent(s.id, selectedDate))
    : [];

  const totalParcial = monthServices.reduce((sum, s) => {
    const dias = entries.filter((e) => e.service_id === s.id).length;
    return sum + dias * Number(s.daily_value);
  }, 0);

  const isCurrentMonth = year === today.getFullYear() && month === today.getMonth();
  const mes = monthName(month).toLowerCase();

  return (
    <div className="flex flex-col gap-3.5">
      <MonthSwitcher
        year={year}
        month={month}
        onChange={(y, m) => {
          setYear(y);
          setMonth(m);
        }}
      />

      {error && <ErrorNotice message={error} />}

      {loading ? (
        <p className="py-16 text-center text-muted">Carregando…</p>
      ) : (
        <Calendar
          year={year}
          month={month}
          services={monthServices}
          entries={entries}
          onDayClick={setSelectedDate}
        />
      )}

      {/* Legenda das etiquetas */}
      {monthServices.length > 0 && (
        <div className="flex flex-wrap justify-center gap-x-[18px] gap-y-2 text-[0.9375rem]">
          {monthServices.map((s) => (
            <span key={s.id} className="flex items-center gap-[7px]">
              <ServiceChip name={s.name} color={s.color} />
              {s.name}
            </span>
          ))}
        </div>
      )}

      {/* Total parcial do mês */}
      <div className="flex items-center justify-between gap-3 border-t-[1.5px] border-dashed border-border-strong pt-3.5">
        <p className="text-base leading-[1.3] text-muted">
          {isCurrentMonth ? "Até agora" : "Total de"}
          <br />
          {isCurrentMonth ? `em ${mes}` : mes}
        </p>
        <p className="font-serif text-[2.25rem] font-semibold">{formatBRL(totalParcial)}</p>
      </div>

      {/* Painel de marcação do dia */}
      {selectedDate && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40"
          onClick={() => setSelectedDate(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="dia-selecionado"
            className="w-full max-w-2xl rounded-t-[28px] bg-background p-5 pb-[calc(2rem+env(safe-area-inset-bottom))] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 id="dia-selecionado" className="font-serif text-[1.625rem] font-semibold first-letter:uppercase">
                {longDayLabel(selectedDate)}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                aria-label="Fechar"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-[1.5px] border-border-strong bg-surface text-foreground"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              {dayServices.map((s) => (
                <ServiceToggle
                  key={s.id}
                  service={s}
                  present={isPresent(s.id, selectedDate)}
                  onToggle={() => handleToggle(s, selectedDate)}
                />
              ))}
              {dayServices.length === 0 && (
                <p className="text-center text-muted">
                  Nenhum serviço cadastrado. Adicione em Ajustes.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
