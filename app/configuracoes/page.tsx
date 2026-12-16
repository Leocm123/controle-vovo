"use client";

import { useEffect, useRef, useState } from "react";
import ErrorNotice from "@/components/ErrorNotice";
import ServiceChip from "@/components/ServiceChip";
import {
  Service,
  getServices,
  getSettings,
  createService,
  updateService,
  setServiceActive,
  updateNumPeople,
} from "@/lib/queries";
import { SERVICE_COLORS, nextFreeColor } from "@/lib/palette";

type EditableService = {
  key: string;
  id?: string;
  name: string;
  daily_value: string; // string para facilitar a edição no input
  color: string;
};

const INPUT =
  "mt-1.5 w-full rounded-xl border-[1.5px] border-border-strong bg-white p-3 text-[1.125rem] text-foreground";
const LABEL = "block text-[0.9375rem] font-bold text-muted";

export default function ConfiguracoesPage() {
  const keyCounter = useRef(0);
  const nextKey = () => `k${keyCounter.current++}`;

  const [services, setServices] = useState<EditableService[]>([]);
  const [archived, setArchived] = useState<Service[]>([]);
  const [numPeople, setNumPeople] = useState("4");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [s, cfg] = await Promise.all([getServices(), getSettings()]);
      setServices(s.filter((svc) => svc.active).map(toEditable));
      setArchived(s.filter((svc) => !svc.active));
      setNumPeople(String(cfg.num_people));
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  function toEditable(svc: Service): EditableService {
    return {
      key: nextKey(),
      id: svc.id,
      name: svc.name,
      daily_value: String(svc.daily_value),
      color: svc.color,
    };
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function updateField(key: string, field: keyof EditableService, value: string) {
    setServices((prev) =>
      prev.map((s) => (s.key === key ? { ...s, [field]: value } : s))
    );
    setSaved(false);
  }

  function addService() {
    setServices((prev) => [
      ...prev,
      {
        key: nextKey(),
        name: "",
        daily_value: "0",
        color: nextFreeColor([...prev.map((s) => s.color), ...archived.map((s) => s.color)]),
      },
    ]);
    setSaved(false);
  }

  /** Tira o serviço das opções de marcar. O histórico continua guardado. */
  async function stopUsing(item: EditableService) {
    // Serviço novo, ainda não salvo: só some da lista.
    if (!item.id) {
      setServices((prev) => prev.filter((s) => s.key !== item.key));
      return;
    }
    const confirmar = window.confirm(
      `Parar de usar "${item.name}"? Ele não aparecerá mais para marcar, mas os dias já marcados continuam guardados nos meses anteriores. Você pode voltar a usar quando quiser.`
    );
    if (!confirmar) return;
    try {
      await setServiceActive(item.id, false);
      setServices((prev) => prev.filter((s) => s.key !== item.key));
      setArchived((prev) => [
        ...prev,
        {
          id: item.id!,
          name: item.name,
          daily_value: parseFloat(item.daily_value.replace(",", ".")) || 0,
          color: item.color,
          active: false,
          created_at: "",
        },
      ]);
    } catch (err) {
      console.error(err);
      alert("Não foi possível alterar. Tente novamente.");
    }
  }

  async function reactivate(svc: Service) {
    try {
      await setServiceActive(svc.id, true);
      setArchived((prev) => prev.filter((s) => s.id !== svc.id));
      setServices((prev) => [...prev, toEditable({ ...svc, active: true })]);
    } catch (err) {
      console.error(err);
      alert("Não foi possível alterar. Tente novamente.");
    }
  }

  async function save() {
    setSaving(true);
    try {
      for (const s of services) {
        const value = parseFloat(s.daily_value.replace(",", ".")) || 0;
        const name = s.name.trim();
        if (!name) continue; // ignora linhas sem nome
        if (s.id) {
          await updateService(s.id, name, value, s.color);
        } else {
          await createService(name, value, s.color);
        }
      }
      await updateNumPeople(parseInt(numPeople, 10) || 1);
      await load(); // recarrega para obter ids novos
      setSaved(true);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : String(err));
      alert("Não foi possível salvar. Veja o detalhe do erro na tela.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-serif text-[1.5rem] font-semibold">Serviços e valores</h2>

      {error && <ErrorNotice message={error} />}

      {loading ? (
        <p className="py-16 text-center text-muted">Carregando…</p>
      ) : (
        <>
          <div className="flex flex-col gap-3.5">
            {services.map((s) => {
              // Mantém a cor atual visível mesmo que não seja da paleta.
              const colors = SERVICE_COLORS.some((c) => c.value === s.color.toLowerCase())
                ? SERVICE_COLORS
                : [...SERVICE_COLORS, { value: s.color, name: "Cor atual" }];
              return (
                <div key={s.key} className="rounded-[18px] border border-border bg-surface p-4">
                  <div className="mb-3 flex items-center gap-3">
                    <ServiceChip name={s.name || "?"} color={s.color} size="lg" />
                    <span className="font-serif text-[1.25rem] font-semibold">
                      {s.name.trim() || "Novo serviço"}
                    </span>
                  </div>

                  <label className={LABEL} htmlFor={`nome-${s.key}`}>
                    Nome do serviço
                  </label>
                  <input
                    id={`nome-${s.key}`}
                    type="text"
                    value={s.name}
                    onChange={(e) => updateField(s.key, "name", e.target.value)}
                    placeholder="Ex: Cuidadora"
                    className={INPUT}
                  />

                  <label className={`${LABEL} mt-3.5`} htmlFor={`valor-${s.key}`}>
                    Valor por dia (R$)
                  </label>
                  <input
                    id={`valor-${s.key}`}
                    type="text"
                    inputMode="decimal"
                    value={s.daily_value}
                    onChange={(e) => updateField(s.key, "daily_value", e.target.value)}
                    placeholder="0,00"
                    className={INPUT}
                  />

                  <p className={`${LABEL} mt-3.5`} id={`cor-${s.key}`}>
                    Cor
                  </p>
                  <div role="group" aria-labelledby={`cor-${s.key}`} className="mt-2 flex flex-wrap gap-2.5">
                    {colors.map((c) => {
                      const selected = c.value.toLowerCase() === s.color.toLowerCase();
                      return (
                        <button
                          key={c.value}
                          type="button"
                          aria-label={c.name}
                          aria-pressed={selected}
                          onClick={() => updateField(s.key, "color", c.value)}
                          className={`flex h-11 w-11 items-center justify-center rounded-full ${
                            selected ? "ring-[3px] ring-foreground ring-offset-2 ring-offset-surface" : ""
                          }`}
                          style={{ backgroundColor: c.value }}
                        >
                          {selected && (
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M5 12.5l4.5 4.5L19 7.5" />
                            </svg>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => stopUsing(s)}
                    className="mt-4 flex min-h-11 items-center gap-2 text-base font-bold text-muted"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="3" y="4" width="18" height="5" rx="1.5" />
                      <path d="M5 9v9.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V9M10 13h4" />
                    </svg>
                    {s.id ? "Parar de usar este serviço" : "Descartar"}
                  </button>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={addService}
            className="rounded-[18px] border-2 border-dashed border-border-strong p-4 text-[1.125rem] font-bold text-primary active:bg-tint"
          >
            + Adicionar serviço
          </button>

          <div className="rounded-[18px] border border-border bg-surface p-4">
            <label className="block font-serif text-[1.25rem] font-semibold" htmlFor="num-pessoas">
              Dividir o custo entre quantas pessoas?
            </label>
            <input
              id="num-pessoas"
              type="number"
              min={1}
              inputMode="numeric"
              value={numPeople}
              onChange={(e) => {
                setNumPeople(e.target.value);
                setSaved(false);
              }}
              className={INPUT}
            />
          </div>

          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="h-14 rounded-[14px] bg-primary text-[1.25rem] font-bold text-white disabled:opacity-60"
          >
            {saving ? "Salvando…" : "Salvar alterações"}
          </button>

          {saved && (
            <p role="status" className="flex items-center justify-center gap-2 text-[1.125rem] font-bold">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <path d="M7.5 12.5l3 3 6-6.5" />
              </svg>
              Alterações salvas
            </p>
          )}

          {archived.length > 0 && (
            <section className="mt-4 flex flex-col gap-3">
              <h2 className="font-serif text-[1.5rem] font-semibold">Serviços que não são mais usados</h2>
              <p className="text-base text-muted">
                Os dias já marcados continuam no histórico dos meses anteriores.
              </p>
              {archived.map((svc) => (
                <div
                  key={svc.id}
                  className="flex items-center gap-3 rounded-[18px] border border-border bg-surface p-4"
                >
                  <ServiceChip name={svc.name} color={svc.color} size="lg" />
                  <span className="flex-1 text-[1.125rem] font-bold">{svc.name}</span>
                  <button
                    type="button"
                    onClick={() => reactivate(svc)}
                    className="min-h-11 rounded-xl border-2 border-foreground px-3.5 text-base font-bold active:bg-tint"
                  >
                    Voltar a usar
                  </button>
                </div>
              ))}
            </section>
          )}
        </>
      )}
    </div>
  );
}
