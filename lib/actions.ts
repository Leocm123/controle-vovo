"use server";

// Acesso ao banco (Neon / Postgres). Tudo aqui roda só no servidor: a
// DATABASE_URL nunca chega ao navegador.

import { neon } from "@neondatabase/serverless";
import { monthRange } from "./format";
import type { Entry, Result, Service, Settings } from "./types";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const COLOR_RE = /^#[0-9a-f]{6}$/i;

/** Erro com mensagem escrita por nós, segura para mostrar na tela. */
class PublicError extends Error {}

function db() {
  // Tolera o valor colado como linha de .env (DATABASE_URL="...").
  const url = process.env.DATABASE_URL?.trim()
    .replace(/^DATABASE_URL\s*=\s*/, "")
    .replace(/^["']|["']$/g, "");
  if (!url) {
    throw new PublicError(
      "Banco de dados não configurado: defina a variável DATABASE_URL (no .env.local ou nas configurações da Vercel)."
    );
  }
  return neon(url);
}

/**
 * Executa a operação e converte qualquer falha num erro para a tela.
 * Erros do driver/banco podem conter a connection string (com senha), então
 * só as mensagens escritas por nós (PublicError) vão para o navegador; o
 * detalhe completo fica no log do servidor.
 */
async function run<T>(fn: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (err) {
    console.error(err);
    if (err instanceof PublicError) return { ok: false, error: err.message };
    const code = (err as { code?: unknown })?.code;
    const suffix = typeof code === "string" && /^[0-9A-Z]{5}$/.test(code) ? ` (código ${code})` : "";
    return {
      ok: false,
      error: `Não foi possível acessar o banco de dados${suffix}. Detalhes no log do servidor.`,
    };
  }
}

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) throw new PublicError(message);
}

function checkService(name: string, dailyValue: number, color: string) {
  assert(typeof name === "string" && name.trim().length > 0, "Nome do serviço inválido.");
  assert(Number.isFinite(dailyValue) && dailyValue >= 0, "Valor por dia inválido.");
  assert(COLOR_RE.test(color), "Cor inválida.");
}

/**
 * Lista todos os serviços, em ordem de criação, inclusive os que não são mais
 * usados (active = false): eles continuam aparecendo no histórico.
 */
export async function getServices(): Promise<Result<Service[]>> {
  return run(async () => {
    const sql = db();
    const rows = await sql`
      select id, name, daily_value::float8 as daily_value, color, active,
             created_at::text as created_at
      from services
      order by created_at asc`;
    return rows as Service[];
  });
}

/** Registros de serviços prestados dentro de um mês. `month` é 0-11. */
export async function getMonthEntries(
  year: number,
  month: number
): Promise<Result<Entry[]>> {
  return run(async () => {
    assert(Number.isInteger(year) && Number.isInteger(month), "Mês inválido.");
    const { start, end } = monthRange(year, month);
    const sql = db();
    const rows = await sql`
      select id, service_id, entry_date::text as entry_date,
             created_at::text as created_at
      from service_entries
      where entry_date between ${start} and ${end}`;
    return rows as Entry[];
  });
}

/** Marca ou desmarca um serviço num dia. */
export async function toggleEntry(
  serviceId: string,
  entryDate: string,
  currentlyPresent: boolean
): Promise<Result<null>> {
  return run(async () => {
    assert(UUID_RE.test(serviceId), "Serviço inválido.");
    assert(DATE_RE.test(entryDate), "Data inválida.");
    const sql = db();
    if (currentlyPresent) {
      await sql`
        delete from service_entries
        where service_id = ${serviceId} and entry_date = ${entryDate}`;
    } else {
      await sql`
        insert into service_entries (service_id, entry_date)
        values (${serviceId}, ${entryDate})
        on conflict (service_id, entry_date) do nothing`;
    }
    return null;
  });
}

/** Configurações gerais (linha única, id = 1). */
export async function getSettings(): Promise<Result<Settings>> {
  return run(async () => {
    const sql = db();
    const rows = await sql`select id, num_people from app_settings where id = 1`;
    assert(rows.length === 1, "Configurações não encontradas. Rode o db/schema.sql no Neon.");
    return rows[0] as Settings;
  });
}

/** Atualiza o número de pessoas que dividem o custo. */
export async function updateNumPeople(numPeople: number): Promise<Result<null>> {
  return run(async () => {
    assert(Number.isInteger(numPeople) && numPeople >= 1, "Número de pessoas inválido.");
    const sql = db();
    await sql`update app_settings set num_people = ${numPeople} where id = 1`;
    return null;
  });
}

/** Cria um novo serviço. */
export async function createService(
  name: string,
  dailyValue: number,
  color: string
): Promise<Result<null>> {
  return run(async () => {
    checkService(name, dailyValue, color);
    const sql = db();
    await sql`
      insert into services (name, daily_value, color)
      values (${name.trim()}, ${dailyValue}, ${color})`;
    return null;
  });
}

/** Atualiza nome, valor e cor de um serviço. */
export async function updateService(
  id: string,
  name: string,
  dailyValue: number,
  color: string
): Promise<Result<null>> {
  return run(async () => {
    assert(UUID_RE.test(id), "Serviço inválido.");
    checkService(name, dailyValue, color);
    const sql = db();
    await sql`
      update services
      set name = ${name.trim()}, daily_value = ${dailyValue}, color = ${color}
      where id = ${id}`;
    return null;
  });
}

/**
 * Para de usar um serviço (ou volta a usar). Serviços nunca são apagados:
 * os dias marcados fazem parte do histórico dos meses anteriores.
 */
export async function setServiceActive(id: string, active: boolean): Promise<Result<null>> {
  return run(async () => {
    assert(UUID_RE.test(id), "Serviço inválido.");
    assert(typeof active === "boolean", "Valor inválido.");
    const sql = db();
    await sql`update services set active = ${active} where id = ${id}`;
    return null;
  });
}
