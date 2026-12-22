"use client";

import type { MessageKey, TFn } from "@/lib/i18n/messages";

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

const KNOWN = new Set([
  "invalid_input", "already_in_family", "not_a_member", "not_found", "limit_reached", "invite_invalid", "pin_wrong",
  "pin_locked", "device_invalid", "pin_required", "pin_not_set", "rate_limited", "child_device", "consent_required", "unauthorized", "not_configured", "unsupported_exercise", "network",
]);
/** Testo localizzato per un codice d'errore dell'API. */
export function errorText(code: string | null, t: TFn): string {
  return KNOWN.has(code ?? "") ? t(`error.${code}` as MessageKey) : t("error.generic");
}
