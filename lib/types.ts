export type Service = {
  id: string;
  name: string;
  daily_value: number;
  color: string;
  active: boolean;
  created_at: string;
};

export type Entry = {
  id: string;
  service_id: string;
  entry_date: string; // "YYYY-MM-DD"
  created_at: string;
};

export type Settings = {
  id: number;
  num_people: number;
};

/**
 * Resultado de uma Server Action. Em produção o Next.js esconde a mensagem de
 * erros lançados no servidor, então devolvemos o erro como dado para que a
 * tela consiga mostrá-lo.
 */
export type Result<T> = { ok: true; data: T } | { ok: false; error: string };
