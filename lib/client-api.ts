"use client";

export interface ApiResult<T> { ok: boolean; status: number; data: T | null; error: string | null }

/** JSON fetch helper for our own API routes. Error bodies are stable codes. */
export async function api<T = Record<string, unknown>>(
  path: string, method = "GET", body?: unknown,
): Promise<ApiResult<T>> {
  try {
    const res = await fetch(path, {
      method,
      headers: body ? { "content-type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    return {
      ok: res.ok, status: res.status,
      data: res.ok ? (json as T) : null,
      error: res.ok ? null : String(json?.error ?? "internal_error"),
    };
  } catch {
    return { ok: false, status: 0, data: null, error: "network" };
  }
}

const MESSAGES: Record<string, string> = {
  invalid_input: "Controlla i dati inseriti.",
  already_in_family: "Fai già parte di una famiglia.",
  not_a_member: "Non fai parte di nessuna famiglia.",
  not_found: "Non trovato.",
  limit_reached: "Limite raggiunto.",
  invite_invalid: "Codice invito non valido o scaduto.",
  pin_wrong: "PIN sbagliato.",
  pin_locked: "Troppi tentativi: riprova tra qualche minuto.",
  device_invalid: "Questo dispositivo non è autorizzato.",
  unauthorized: "Accesso richiesto.",
  not_configured: "Servizio non ancora configurato.",
  unsupported_exercise: "Esercizio non supportato.",
  network: "Connessione assente. Riprova.",
};
export const errorText = (code: string | null) => MESSAGES[code ?? ""] ?? "Qualcosa è andato storto. Riprova.";
