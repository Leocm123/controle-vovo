"use client";

import ServiceChip from "./ServiceChip";
import { Service, Entry } from "@/lib/queries";
import { WEEKDAYS, daysInMonth, firstWeekday, dateStr, todayStr } from "@/lib/format";

type Props = {
  year: number;
  month: number; // 0-11
  services: Service[];
  entries: Entry[];
  onDayClick: (date: string) => void;
};

export default function Calendar({ year, month, services, entries, onDayClick }: Props) {
  const total = daysInMonth(year, month);
  const offset = firstWeekday(year, month);
  const today = todayStr();

  const cells: (number | null)[] = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= total; d++) cells.push(d);

  function servicesOn(date: string): Service[] {
    return services.filter((s) =>
      entries.some((e) => e.service_id === s.id && e.entry_date === date)
    );
  }

  return (
    <div className="rounded-[18px] border border-border bg-surface px-2 pb-2 pt-2.5">
      <div className="mb-1 grid grid-cols-7">
        {WEEKDAYS.map((w) => (
          <div key={w} className="pb-1.5 pt-0.5 text-center text-[0.8125rem] font-bold text-muted">
            {w}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (d === null) return <div key={`empty-${i}`} />;
          const date = dateStr(year, month, d);
          const active = servicesOn(date);
          const isToday = date === today;
          const names = active.map((s) => s.name).join(" e ");
          return (
            <button
              key={date}
              type="button"
              onClick={() => onDayClick(date)}
              aria-label={`Dia ${d}${isToday ? ", hoje" : ""}${names ? `: ${names}` : ""}`}
              className={`flex h-[68px] flex-col items-center gap-1 rounded-xl border-2 pt-1 active:brightness-95 ${
                active.length ? "bg-tint" : "bg-surface"
              } ${isToday ? "border-foreground" : "border-transparent"}`}
            >
              <span className="text-[1.1875rem] font-bold leading-none">{d}</span>
              <span className="flex flex-wrap justify-center gap-[3px]">
                {active.map((s) => (
                  <ServiceChip key={s.id} name={s.name} color={s.color} size="sm" />
                ))}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
