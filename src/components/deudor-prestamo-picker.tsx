"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Phone,
  Mail,
  AlertOctagon,
  CheckCircle2,
  RefreshCw,
  X,
} from "lucide-react";
import { ContactAvatar } from "@/components/contact-avatar";
import { money, loanBalance, rel, type Prestamo } from "@/lib/dashboard-context";

const SOFT_EASE = [0.22, 1, 0.36, 1] as const;

interface DeudorPrestamoPickerProps {
  prestamos: Prestamo[];
  selectedId: string;
  onSelect: (prestamo: Prestamo) => void;
}

type FilterStatus = "todos" | "atrasados" | "al_dia";

/**
 * Selector inteligente de deudores y préstamos para el registro de cobros.
 * 
 * Resuelve problemas de usabilidad críticos en carteras de crédito:
 * 1. Desambiguación: Si existen múltiples préstamos a la misma persona (ej. dos préstamos a "Madre"),
 *    muestra el alias/concepto, saldo restante y fecha de vencimiento para identificar cuál cobrar.
 * 2. Filtrado de saldados: Excluye automáticamente préstamos ya pagados o cancelados con saldo <= 0.01.
 * 3. Búsqueda instantánea y filtros rápidos: Permite filtrar por atrasados, al día o buscar por nombre/alias.
 */
export function DeudorPrestamoPicker({
  prestamos,
  selectedId,
  onSelect,
}: DeudorPrestamoPickerProps) {
  // 1. Filtrar solo préstamos que NO estén pagados ni cancelados y con saldo > 0.01
  const prestamosPendientes = useMemo(() => {
    return prestamos.filter(
      (p) => p.estado !== "pagado" && p.estado !== "cancelado" && loanBalance(p) > 0.01
    );
  }, [prestamos]);

  const selectedPrestamo = useMemo(() => {
    return prestamos.find((p) => p.id === selectedId) ?? null;
  }, [prestamos, selectedId]);

  // Si ya hay un préstamo seleccionado, mostramos la tarjeta compacta (con opción de cambiar)
  const [isSearching, setIsSearching] = useState<boolean>(!selectedId);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("todos");
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Enfocar el input de búsqueda automáticamente al abrir el selector
  useEffect(() => {
    if (isSearching) {
      searchInputRef.current?.focus();
    }
  }, [isSearching]);

  // Filtrado reactivo en tiempo real con buscador multi-campo
  const filteredList = useMemo(() => {
    const q = query.trim().toLowerCase();

    return prestamosPendientes.filter((p) => {
      const contacto = rel(p.contactos);
      const isAtrasado = p.estado === "atrasado";

      // Filtro de estado
      if (statusFilter === "atrasados" && !isAtrasado) return false;
      if (statusFilter === "al_dia" && isAtrasado) return false;

      // Filtro de texto (nombre, teléfono, email, notas del contacto, concepto del préstamo y notas)
      if (!q) return true;

      const cExt = contacto as { nombre?: string; telefono?: string | null; email?: string | null; notas?: string | null } | null;
      const nombreContacto = (cExt?.nombre ?? "").toLowerCase();
      const telefono = (cExt?.telefono ?? "").toLowerCase();
      const email = (cExt?.email ?? "").toLowerCase();
      const notasContacto = (cExt?.notas ?? "").toLowerCase();
      const nombrePrestamo = (p.nombre ?? "").toLowerCase();
      const notasPrestamo = (p.notas ?? "").toLowerCase();

      return (
        nombreContacto.includes(q) ||
        telefono.includes(q) ||
        email.includes(q) ||
        notasContacto.includes(q) ||
        nombrePrestamo.includes(q) ||
        notasPrestamo.includes(q)
      );
    });
  }, [prestamosPendientes, query, statusFilter]);

  const countAtrasados = useMemo(
    () => prestamosPendientes.filter((p) => p.estado === "atrasado").length,
    [prestamosPendientes]
  );
  const countAlDia = prestamosPendientes.length - countAtrasados;

  // Si no hay deudas pendientes en todo el espacio
  if (prestamosPendientes.length === 0) {
    return (
      <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-4 text-center">
        <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-2">
          <CheckCircle2 className="w-4 h-4" />
        </div>
        <h4 className="text-xs font-bold text-on-surface">¡Todo al día!</h4>
        <p className="text-[11px] text-on-surface-variant mt-0.5">
          No tienes cobros pendientes por ahora.
        </p>
      </div>
    );
  }

  const filterOptions: Array<{
    value: FilterStatus;
    label: string;
    pillCls: string;
    activeTextCls: string;
    idleTextCls: string;
  }> = [
    {
      value: "todos",
      label: `Todos (${prestamosPendientes.length})`,
      pillCls: "bg-surface-container-lowest border-outline/20",
      activeTextCls: "text-on-surface font-semibold",
      idleTextCls: "text-on-surface-variant hover:text-on-surface",
    },
    ...(countAtrasados > 0
      ? [
          {
            value: "atrasados" as const,
            label: `Con atraso (${countAtrasados})`,
            pillCls: "bg-rose-500/15 border-rose-500/40",
            activeTextCls: "text-rose-700 dark:text-rose-300 font-semibold",
            idleTextCls: "text-rose-600 dark:text-rose-400 hover:bg-rose-500/10",
          },
        ]
      : []),
    {
      value: "al_dia",
      label: `Al día (${countAlDia})`,
      pillCls: "bg-emerald-500/15 border-emerald-500/40",
      activeTextCls: "text-emerald-700 dark:text-emerald-300 font-semibold",
      idleTextCls: "text-on-surface-variant hover:text-on-surface",
    },
  ];

  const isSelectedView = Boolean(selectedPrestamo && !isSearching);

  return (
    <AnimatePresence mode="wait" initial={false}>
      {isSelectedView && selectedPrestamo ? (
        // ─── Estado Seleccionado: Tarjeta compacta moderna ──────────────────
        <motion.div
          key="selected"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18, ease: SOFT_EASE }}
          className="space-y-1.5"
        >
          <label className="block text-xs font-semibold text-on-surface">
            ¿A quién le estás cobrando?
          </label>
          {(() => {
            const contacto = rel(selectedPrestamo.contactos);
            const cExt = contacto as { telefono?: string | null } | null;
            const telefono = cExt?.telefono;

            return (
              <button
                type="button"
                onClick={() => setIsSearching(true)}
                title="Cambiar persona o préstamo"
                className="w-full text-left rounded-xl border border-outline/20 bg-surface-container-low/40 hover:bg-primary/5 hover:border-primary/40 transition-all px-3.5 py-2.5 flex items-center justify-between gap-2.5 cursor-pointer group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <ContactAvatar
                    name={contacto?.nombre ?? "Contacto"}
                    size={36}
                    className="rounded-xl shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="font-heading font-bold text-sm text-on-surface truncate block leading-tight">
                      {contacto?.nombre ?? "Sin contacto"}
                    </span>
                    <span className="text-[11px] text-on-surface-variant truncate block mt-0.5">
                      {selectedPrestamo.nombre} · Día {selectedPrestamo.dia_pago}
                      {telefono ? ` · ${telefono}` : ""}
                    </span>
                  </div>
                </div>

                <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/10 text-primary group-hover:bg-primary/20 text-[11px] font-semibold transition-colors">
                  <RefreshCw className="w-3 h-3" />
                  <span>Cambiar</span>
                </span>
              </button>
            );
          })()}
        </motion.div>
      ) : (
        // ─── Estado Buscador / Selector Desplegable Moderno ──────────────────
        <motion.div
          key="searching"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18, ease: SOFT_EASE }}
          className="space-y-1.5"
        >
          <div className="flex items-center justify-between gap-2">
            <label className="block text-xs font-semibold text-on-surface">
              ¿A quién le estás cobrando?
            </label>
            {selectedPrestamo && (
              <button
                type="button"
                onClick={() => setIsSearching(false)}
                className="text-[11px] font-medium text-on-surface-variant hover:text-on-surface inline-flex items-center gap-1 cursor-pointer transition-colors"
              >
                <X className="w-3 h-3" />
                <span>Cancelar</span>
              </button>
            )}
          </div>

          <div className="rounded-xl border border-outline/15 bg-surface-container-lowest p-2.5 sm:p-3 shadow-xs space-y-2.5">
            {/* Input de Búsqueda */}
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 absolute left-3 text-on-surface-variant pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Buscar por nombre, apodo o motivo..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full h-10 pl-9 pr-8 rounded-xl bg-surface-container-low/40 focus:bg-surface-container-lowest text-on-surface text-xs font-medium border border-outline/20 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 placeholder:text-on-surface-variant/60 transition-all"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2 p-1 text-on-surface-variant hover:text-on-surface rounded-md cursor-pointer transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filtros rápidos responsivos con pastilla deslizante sin rebote */}
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex flex-wrap items-center gap-1 p-0.5 rounded-lg bg-surface-container-low border border-outline/12">
                {filterOptions.map((opt) => {
                  const active = statusFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setStatusFilter(opt.value)}
                      className={`relative px-2.5 py-1 rounded-md text-[11px] transition-colors duration-200 cursor-pointer select-none ${
                        active ? opt.activeTextCls : opt.idleTextCls
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="picker-status-filter-pill"
                          transition={{ duration: 0.2, ease: SOFT_EASE }}
                          className={`absolute inset-0 rounded-md border shadow-2xs ${opt.pillCls}`}
                        />
                      )}
                      <span className="relative z-10 whitespace-nowrap">{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              <span className="text-[10px] text-on-surface-variant shrink-0">
                {filteredList.length} resultado{filteredList.length !== 1 ? "s" : ""}
              </span>
            </div>

            {/* Lista de Deudores y Préstamos */}
            <div className="max-h-56 overflow-y-auto space-y-1 pr-0.5">
              {filteredList.length === 0 ? (
                <div className="py-6 text-center text-xs text-on-surface-variant">
                  No encontramos a nadie con ese dato.
                </div>
              ) : (
                filteredList.map((p) => {
                  const contacto = rel(p.contactos);
                  const balance = loanBalance(p);
                  const isSelected = p.id === selectedId;
                  const isAtrasado = p.estado === "atrasado";
                  const cExt = contacto as {
                    telefono?: string | null;
                    email?: string | null;
                    notas?: string | null;
                  } | null;
                  const telefono = cExt?.telefono;
                  const email = cExt?.email;
                  const notasContacto = cExt?.notas;

                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        onSelect(p);
                        setIsSearching(false);
                      }}
                      className={`w-full text-left group flex items-center justify-between gap-2.5 p-2 rounded-xl border transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-primary/8 border-primary/35"
                          : "border-transparent hover:bg-surface-container-low"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ContactAvatar
                          name={contacto?.nombre ?? "Contacto"}
                          size={34}
                          className="rounded-xl shrink-0"
                        />

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold text-xs text-on-surface group-hover:text-primary transition-colors truncate">
                              {contacto?.nombre ?? "Sin contacto"}
                            </span>
                            {telefono && (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant shrink-0">
                                <Phone className="w-2.5 h-2.5 text-primary" />
                                {telefono}
                              </span>
                            )}
                            {email && !telefono && (
                              <span className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant truncate max-w-[140px]">
                                <Mail className="w-2.5 h-2.5 text-primary shrink-0" />
                                <span className="truncate">{email}</span>
                              </span>
                            )}
                          </div>

                          <div className="text-[11px] text-on-surface-variant truncate mt-0.5">
                            <span className="font-medium text-on-surface-variant group-hover:text-on-surface">
                              {p.nombre}
                            </span>
                            <span> · Día {p.dia_pago}</span>
                          </div>

                          {notasContacto && (
                            <p className="text-[10px] text-on-surface-variant/80 italic truncate mt-0.5 max-w-[220px] sm:max-w-xs">
                              {notasContacto}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span
                          className={`font-mono text-xs font-bold block ${
                            isAtrasado ? "text-error" : "text-on-surface"
                          }`}
                        >
                          {money(balance)}
                        </span>
                        {isAtrasado ? (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold badge-atrasado mt-0.5">
                            <AlertOctagon className="w-2.5 h-2.5 shrink-0" />
                            {p.dias_atraso > 0 ? `${p.dias_atraso}d` : "Atraso"}
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-bold badge-al-dia mt-0.5">
                            Al día
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
