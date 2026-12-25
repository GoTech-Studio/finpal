"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isValidUuid, safeActionError, sanitizeText } from "@/lib/security";
import { encryptFieldSync, decryptFieldSync } from "@/lib/crypto";
import { checkRateLimit, QUOTAS } from "@/lib/rate-limit";
import { getLocalDateString } from "@/lib/format-date";

const TIPOS_VALIDOS = new Set(["ingreso", "gasto"]);
const FRECUENCIAS_VALIDAS = new Set(["semanal", "quincenal", "mensual", "anual"]);

export interface MovimientoRecurrente {
  id: string;
  espacio_id: string;
  cuenta_dinero_id: string;
  categoria_id: string | null;
  tipo: "ingreso" | "gasto";
  nombre: string;
  monto: number;
  frecuencia: "semanal" | "quincenal" | "mensual" | "anual";
  dia_ejecucion: number;
  activo: boolean;
  ultima_ejecucion: string | null;
  notas: string | null;
  created_at: string;
  cuentas_dinero?: { id: string; nombre: string } | { id: string; nombre: string }[] | null;
  categorias?: { id: string; nombre: string } | { id: string; nombre: string }[] | null;
}

function isMissingTableError(message?: string): boolean {
  if (!message) return false;
  const lower = message.toLowerCase();
  return (
    lower.includes("movimientos_recurrentes") &&
    (lower.includes("does not exist") || lower.includes("relation") || lower.includes("schema cache"))
  );
}

export async function getMovimientosRecurrentes(espacioId: string): Promise<{
  items: MovimientoRecurrente[];
  migrationPending?: boolean;
}> {
  if (!isValidUuid(espacioId)) return { items: [] };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { items: [] };

  const { data, error } = await supabase
    .from("movimientos_recurrentes")
    .select(`
      id, espacio_id, cuenta_dinero_id, categoria_id, tipo, nombre, monto,
      frecuencia, dia_ejecucion, activo, ultima_ejecucion, notas, created_at,
      cuentas_dinero(id, nombre),
      categorias(id, nombre)
    `)
    .eq("espacio_id", espacioId)
    .order("activo", { ascending: false })
    .order("dia_ejecucion", { ascending: true })
    .limit(QUOTAS.MAX_RECURRING_PER_WORKSPACE);

  if (error) {
    if (isMissingTableError(error.message)) {
      return { items: [], migrationPending: true };
    }
    return { items: [] };
  }

  const items = (data ?? []).map((row) => ({
    ...row,
    notas: decryptFieldSync(row.notas),
  })) as unknown as MovimientoRecurrente[];

  return { items };
}

export async function crearMovimientoRecurrente(
  espacioId: string,
  payload: {
    tipo: "ingreso" | "gasto";
    nombre: string;
    monto: number;
    cuenta_dinero_id: string;
    categoria_nombre?: string;
    frecuencia: "semanal" | "quincenal" | "mensual" | "anual";
    dia_ejecucion: number;
    notas?: string;
  },
) {
  if (!isValidUuid(espacioId)) return { error: "Espacio no válido" };
  if (!isValidUuid(payload.cuenta_dinero_id)) return { error: "Selecciona una cuenta válida" };
  if (!TIPOS_VALIDOS.has(payload.tipo)) return { error: "Tipo de movimiento no válido" };
  if (!FRECUENCIAS_VALIDAS.has(payload.frecuencia)) return { error: "Frecuencia no válida" };

  const nombre = sanitizeText(payload.nombre, 120);
  if (!nombre) return { error: "Ingresa un nombre (ej. Sueldo, Alquiler)" };

  const monto = Number(payload.monto);
  if (!Number.isFinite(monto) || monto <= 0) return { error: "El monto debe ser mayor a 0" };

  const dia = Math.min(31, Math.max(1, Math.round(Number(payload.dia_ejecucion) || 1)));

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sesión expirada" };

  const rl = await checkRateLimit({
    action: "mutation:recurrente",
    limit: 20,
    windowMs: 60_000,
    identifier: user.id,
  });
  if (!rl.allowed) return { error: rl.message! };

  const { count: currentCount } = await supabase
    .from("movimientos_recurrentes")
    .select("id", { count: "exact", head: true })
    .eq("espacio_id", espacioId);

  if ((currentCount ?? 0) >= QUOTAS.MAX_RECURRING_PER_WORKSPACE) {
    return {
      error: `Has alcanzado el límite de ${QUOTAS.MAX_RECURRING_PER_WORKSPACE} movimientos recurrentes en este espacio.`,
    };
  }

  let categoriaId: string | null = null;
  const catName = sanitizeText(payload.categoria_nombre, 100);
  if (catName) {
    const { data: existingCat } = await supabase
      .from("categorias")
      .select("id")
      .eq("espacio_id", espacioId)
      .eq("nombre", catName)
      .eq("tipo", payload.tipo)
      .maybeSingle();

    if (existingCat?.id) {
      categoriaId = existingCat.id;
    } else {
      const { data: newCat } = await supabase
        .from("categorias")
        .insert({ espacio_id: espacioId, nombre: catName, tipo: payload.tipo })
        .select("id")
        .single();
      if (newCat?.id) categoriaId = newCat.id;
    }
  }

  const notasLimpias = sanitizeText(payload.notas, 300);

  const { error } = await supabase.from("movimientos_recurrentes").insert({
    espacio_id: espacioId,
    cuenta_dinero_id: payload.cuenta_dinero_id,
    categoria_id: categoriaId,
    tipo: payload.tipo,
    nombre,
    monto,
    frecuencia: payload.frecuencia,
    dia_ejecucion: dia,
    activo: true,
    notas: notasLimpias ? encryptFieldSync(notasLimpias) : null,
  });

  if (error) {
    if (isMissingTableError(error.message)) {
      return { error: "Esta función aún no está habilitada en la base de datos." };
    }
    return { error: safeActionError("crearMovimientoRecurrente", error, "No se pudo guardar el movimiento recurrente.") };
  }

  revalidatePath("/movimientos");
  revalidatePath("/inicio");
  return { success: true };
}

export async function toggleMovimientoRecurrente(id: string, espacioId: string, activo: boolean) {
  if (!isValidUuid(id) || !isValidUuid(espacioId)) return { error: "Identificador inválido" };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sesión expirada" };

  const rl = await checkRateLimit({
    action: "mutation:recurrente",
    limit: 30,
    windowMs: 60_000,
    identifier: user.id,
  });
  if (!rl.allowed) return { error: rl.message! };

  const { error } = await supabase
    .from("movimientos_recurrentes")
    .update({ activo: Boolean(activo), updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("espacio_id", espacioId);

  if (error) return { error: safeActionError("toggleMovimientoRecurrente", error, "No se pudo actualizar el movimiento recurrente.") };
  revalidatePath("/movimientos");
  return { success: true };
}

export async function eliminarMovimientoRecurrente(id: string, espacioId: string) {
  if (!isValidUuid(id) || !isValidUuid(espacioId)) return { error: "Identificador inválido" };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sesión expirada" };

  const rl = await checkRateLimit({
    action: "mutation:recurrente",
    limit: 20,
    windowMs: 60_000,
    identifier: user.id,
  });
  if (!rl.allowed) return { error: rl.message! };

  const { error } = await supabase
    .from("movimientos_recurrentes")
    .delete()
    .eq("id", id)
    .eq("espacio_id", espacioId);

  if (error) return { error: safeActionError("eliminarMovimientoRecurrente", error, "No se pudo eliminar el movimiento recurrente.") };
  revalidatePath("/movimientos");
  return { success: true };
}

export async function ejecutarMovimientoRecurrente(
  id: string,
  espacioId: string,
  zonaHoraria = "America/La_Paz",
) {
  if (!isValidUuid(id) || !isValidUuid(espacioId)) return { error: "Identificador inválido" };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sesión expirada" };

  const rl = await checkRateLimit({
    action: "mutation:movimiento",
    limit: 30,
    windowMs: 60_000,
    identifier: user.id,
  });
  if (!rl.allowed) return { error: rl.message! };

  const { count: txCount } = await supabase
    .from("transacciones")
    .select("id", { count: "exact", head: true })
    .eq("espacio_id", espacioId);

  if ((txCount ?? 0) >= QUOTAS.MAX_TRANSACTIONS_PER_WORKSPACE) {
    return {
      error: `Has alcanzado el límite de ${QUOTAS.MAX_TRANSACTIONS_PER_WORKSPACE} transacciones en este espacio.`,
    };
  }

  const { data: rec, error: fetchErr } = await supabase
    .from("movimientos_recurrentes")
    .select("id, cuenta_dinero_id, categoria_id, tipo, nombre, monto")
    .eq("id", id)
    .eq("espacio_id", espacioId)
    .single();

  if (fetchErr || !rec) return { error: "No se encontró el movimiento recurrente" };

  const hoy = getLocalDateString(new Date(), zonaHoraria);

  const { error: txErr } = await supabase.from("transacciones").insert({
    espacio_id: espacioId,
    cuenta_dinero_id: rec.cuenta_dinero_id,
    categoria_id: rec.categoria_id,
    tipo: rec.tipo,
    monto: rec.monto,
    ocurrido_en: hoy,
    descripcion: encryptFieldSync(`${rec.nombre} (Recurrente)`),
  });

  if (txErr) return { error: safeActionError("ejecutarMovimientoRecurrente", txErr, "No se pudo registrar el movimiento recurrente.") };

  await supabase
    .from("movimientos_recurrentes")
    .update({ ultima_ejecucion: hoy, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("espacio_id", espacioId);

  revalidatePath("/movimientos");
  revalidatePath("/cuentas");
  revalidatePath("/inicio");
  return { success: true, message: `Registrado: ${rec.nombre}` };
}
