"use client";

import { usePathname } from "next/navigation";

export function DashboardRouteSkeleton({ path }: { path?: string | null }) {
  const currentPath = usePathname();
  const target = path || currentPath || "";
  const normalized = target.toLowerCase();

  if (normalized.includes("reportes")) {
    return <SkeletonReportes />;
  }
  if (normalized.includes("prestamos")) {
    return <SkeletonPrestamos />;
  }
  if (normalized.includes("contactos")) {
    return <SkeletonContactos />;
  }
  if (normalized.includes("pagos")) {
    return <SkeletonPagos />;
  }
  if (normalized.includes("cuentas")) {
    return <SkeletonCuentas />;
  }
  if (normalized.includes("movimientos")) {
    return <SkeletonMovimientos />;
  }
  if (normalized.includes("configuracion")) {
    return <SkeletonConfiguracion />;
  }
  if (normalized.includes("espacios")) {
    return <SkeletonEspacios />;
  }

  // Por defecto: Vista Inicio (Panel de control)
  return <SkeletonInicio />;
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. SKELETON INICIO (PANEL DE CONTROL)
// ─────────────────────────────────────────────────────────────────────────────
export function SkeletonInicio() {
  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 skeleton-shimmer" aria-busy="true" aria-label="Cargando panel de control">
      {/* Header */}
      <div className="flex items-start sm:items-center justify-between gap-3 pb-4 border-b border-surface-container-high/60">
        <div className="space-y-2 min-w-0">
          <div className="h-7 w-48 max-w-full bg-surface-container-high rounded-xl" />
          <div className="h-3.5 w-64 max-w-full bg-surface-container rounded-md" />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden md:flex items-center gap-2">
            <div className="h-9 w-24 bg-surface-container-lowest border border-surface-container-high/70 rounded-xl" />
            <div className="h-9 w-24 bg-surface-container-lowest border border-surface-container-high/70 rounded-xl" />
            <div className="h-9 w-24 bg-surface-container-lowest border border-surface-container-high/70 rounded-xl" />
            <div className="h-9 w-24 bg-primary/20 rounded-xl" />
          </div>
          <div className="h-9 w-9 xl:w-28 bg-surface-container-lowest border border-surface-container-high/80 rounded-xl" />
        </div>
      </div>

      {/* 4 Scorecards KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          "bg-emerald-500/15",
          "bg-rose-500/15",
          "bg-blue-500/15",
          "bg-primary/15",
        ].map((iconTint, idx) => (
          <div
            key={idx}
            className="bg-surface-container-lowest rounded-2xl border border-surface-container-high/80 shadow-xs p-3.5 sm:p-5 flex flex-col justify-between gap-3 min-w-0"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="h-3.5 w-20 sm:w-24 bg-surface-container rounded truncate" />
              <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl shrink-0 ${iconTint}`} />
            </div>
            <div className="space-y-1.5 min-w-0">
              <div className="h-6 sm:h-7 w-24 sm:w-28 max-w-full bg-surface-container-high rounded-lg" />
              <div className="h-3 w-28 sm:w-32 max-w-full bg-surface-container/70 rounded" />
            </div>
          </div>
        ))}
      </div>

      {/* Card unificada de préstamos activos */}
      <div className="bg-surface-container-lowest rounded-2xl border border-surface-container-high/80 shadow-xs overflow-hidden">
        <div className="px-4 py-3 border-b border-surface-container-low bg-primary/5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-primary/15 shrink-0" />
            <div className="h-4 w-36 bg-surface-container-high rounded-md" />
            <div className="h-5 w-7 bg-primary/15 rounded-full shrink-0" />
          </div>
          <div className="h-3.5 w-16 bg-primary/20 rounded shrink-0" />
        </div>
        <div className="divide-y divide-surface-container-low">
          {[1, 2, 3].map((i) => (
            <div key={i} className="px-4 py-3.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-surface-container shrink-0" />
                  <div className="space-y-1.5 min-w-0">
                    <div className="h-4 w-32 max-w-full bg-surface-container-high rounded" />
                    <div className="h-3 w-44 max-w-full bg-surface-container rounded" />
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <div className="h-4 w-20 bg-surface-container-high rounded" />
                  <div className="h-3 w-12 bg-surface-container rounded" />
                </div>
              </div>
              <div className="pl-12 mt-2.5">
                <div className="h-1.5 w-full rounded-full bg-surface-container-high" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Card unificada de movimientos recientes */}
      <div className="bg-surface-container-lowest rounded-2xl border border-surface-container-high/80 shadow-xs overflow-hidden">
        <div className="px-4 py-3 border-b border-surface-container-low bg-surface-container-low/40 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-surface-container shrink-0" />
            <div className="h-4 w-40 bg-surface-container-high rounded-md" />
            <div className="h-5 w-7 bg-surface-container rounded-full shrink-0" />
          </div>
          <div className="h-3.5 w-16 bg-primary/20 rounded shrink-0" />
        </div>
        <div className="divide-y divide-surface-container-low">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-surface-container shrink-0" />
                <div className="space-y-1.5 min-w-0">
                  <div className="h-3.5 w-36 max-w-full bg-surface-container-high rounded" />
                  <div className="h-3 w-28 max-w-full bg-surface-container rounded" />
                </div>
              </div>
              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <div className="h-4 w-16 bg-surface-container-high rounded" />
                <div className="h-4 w-14 bg-surface-container rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. SKELETON REPORTES & ANALÍTICA BI
// ─────────────────────────────────────────────────────────────────────────────
export function SkeletonReportes() {
  return (
    <div className="w-full max-w-7xl mx-auto space-y-5 skeleton-shimmer" aria-busy="true" aria-label="Cargando reportes y analítica">
      {/* Header */}
      <div className="flex items-start sm:items-center justify-between gap-3 pb-4 border-b border-surface-container-high/60">
        <div className="space-y-1.5 min-w-0">
          <div className="h-7 sm:h-8 w-44 sm:w-64 max-w-full bg-surface-container-high rounded-xl" />
          <div className="h-3.5 w-60 sm:w-80 max-w-full bg-surface-container rounded-md" />
        </div>
        <div className="flex items-center gap-2 shrink-0 flex-nowrap">
          <div className="h-9 w-28 sm:w-32 bg-surface-container-lowest border border-surface-container-high/80 rounded-xl" />
          <div className="h-9 w-24 sm:w-28 bg-primary/20 rounded-xl" />
        </div>
      </div>

      {/* Barra minimalista de filtros en línea */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5">
        <div className="bg-surface-container-low p-1 rounded-xl flex items-center gap-1">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`flex-1 lg:flex-initial lg:w-16 h-7 rounded-lg ${
                idx === 0 ? "bg-surface-container-lowest shadow-2xs" : "bg-surface-container/60"
              }`}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="h-9 flex-1 lg:w-44 rounded-xl bg-surface-container-lowest border border-surface-container-high/80" />
          <div className="h-9 flex-1 lg:w-44 rounded-xl bg-surface-container-lowest border border-surface-container-high/80" />
        </div>
      </div>

      {/* Pila vertical de widgets a ancho completo */}
      <div className="flex flex-col gap-5">
        {/* 1. 4 Scorecards KPI (2×2 en móvil, 4 en desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            "bg-emerald-500/15",
            "bg-rose-500/15",
            "bg-blue-500/15",
            "bg-teal-500/15",
          ].map((color, idx) => (
            <div
              key={idx}
              className="bg-surface-container-lowest rounded-2xl border border-surface-container-high/80 shadow-xs p-3.5 sm:p-5 flex flex-col justify-between gap-3 min-w-0"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="h-3.5 w-20 sm:w-24 bg-surface-container rounded truncate" />
                <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl shrink-0 ${color}`} />
              </div>
              <div className="space-y-1.5 min-w-0">
                <div className="h-6 sm:h-7 w-24 sm:w-28 max-w-full bg-surface-container-high rounded-lg" />
                <div className="h-3 w-20 sm:w-24 max-w-full bg-surface-container/70 rounded" />
              </div>
            </div>
          ))}
        </div>

        {/* 2. Gráfico ancho completo (Ingresos vs Gastos) */}
        <div className="bg-surface-container-lowest rounded-2xl border border-surface-container-high/80 shadow-xs overflow-hidden">
          <div className="px-4 py-3 border-b border-surface-container-low bg-surface-container-low/40 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-primary/15 shrink-0" />
              <div className="h-4 w-40 bg-surface-container-high rounded-md" />
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <div className="h-5 w-16 bg-emerald-500/15 rounded-full" />
              <div className="h-5 w-16 bg-rose-500/15 rounded-full" />
            </div>
          </div>
          <div className="p-4 sm:p-5">
            <div className="h-52 sm:h-60 flex items-end gap-2 sm:gap-3 px-1 pt-4">
              {[
                [48, 32],
                [66, 44],
                [54, 62],
                [78, 48],
                [60, 38],
                [90, 56],
              ].map(([h1, h2], i) => (
                <div key={i} className="flex-1 flex items-end justify-center gap-1 sm:gap-1.5 h-full">
                  <div className="flex-1 max-w-6 bg-emerald-500/20 rounded-t-md" style={{ height: `${h1}%` }} />
                  <div className="flex-1 max-w-6 bg-rose-500/20 rounded-t-md" style={{ height: `${h2}%` }} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 3. Desglose 2 columnas ancho completo (Gastos por Categoría / Liquidez por Cuenta) */}
        <div className="bg-surface-container-lowest rounded-2xl border border-surface-container-high/80 shadow-xs overflow-hidden">
          <div className="px-4 py-3 border-b border-surface-container-low bg-surface-container-low/40 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-amber-500/15 shrink-0" />
              <div className="h-4 w-44 bg-surface-container-high rounded-md" />
            </div>
            <div className="h-5 w-20 bg-surface-container rounded-full shrink-0" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 p-4 sm:p-5">
            {[78, 56, 38, 24].map((pct, i) => (
              <div key={i} className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-2.5 h-2.5 rounded-full bg-surface-container-high shrink-0" />
                    <div className="h-3.5 w-28 bg-surface-container-high rounded" />
                  </div>
                  <div className="h-3.5 w-20 bg-surface-container rounded shrink-0" />
                </div>
                <div className="h-2 w-full rounded-full bg-surface-container-low overflow-hidden">
                  <div className="h-full rounded-full bg-surface-container-high" style={{ width: `${pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. SKELETON PRÉSTAMOS
// ─────────────────────────────────────────────────────────────────────────────
export function SkeletonPrestamos() {
  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 skeleton-shimmer" aria-busy="true" aria-label="Cargando préstamos">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-surface-container-high/60">
        <div className="space-y-1.5 min-w-0">
          <div className="h-7 w-52 max-w-full bg-surface-container-high rounded-xl" />
          <div className="h-3.5 w-72 max-w-full bg-surface-container rounded-md" />
        </div>
        <div className="h-9 w-full sm:w-36 bg-primary/20 rounded-xl shrink-0" />
      </div>

      {/* 4 KPIs ligeros */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          "bg-primary/15",
          "bg-emerald-500/15",
          "bg-blue-500/15",
          "bg-amber-500/15",
        ].map((iconTint, idx) => (
          <div
            key={idx}
            className="bg-surface-container-lowest border border-surface-container-high/80 shadow-xs rounded-2xl p-3.5 sm:p-5 flex flex-col justify-between gap-3 min-w-0"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="h-3.5 w-20 sm:w-24 bg-surface-container rounded truncate" />
              <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl shrink-0 ${iconTint}`} />
            </div>
            <div className="space-y-1.5 min-w-0">
              <div className="h-6 sm:h-7 w-24 sm:w-28 max-w-full bg-surface-container-high rounded-lg" />
              <div className="h-3 w-20 sm:w-24 max-w-full bg-surface-container/70 rounded" />
            </div>
          </div>
        ))}
      </div>

      {/* Barra unificada de filtros + buscador + switcher */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        <div className="bg-surface-container-low p-1 rounded-xl flex items-center gap-1 overflow-x-auto">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`h-7 flex-1 sm:flex-initial sm:w-20 rounded-lg shrink-0 ${
                idx === 0 ? "bg-surface-container-lowest shadow-2xs" : "bg-surface-container/60"
              }`}
            />
          ))}
        </div>
        <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end">
          <div className="h-9 flex-1 sm:max-w-xs sm:w-56 bg-surface-container-lowest border border-surface-container-high/70 rounded-xl" />
          <div className="hidden sm:flex h-9 w-[68px] bg-surface-container-low border border-surface-container-high/50 rounded-xl shrink-0" />
        </div>
      </div>

      {/* Grid de Tarjetas de Préstamo (con mini-grilla 2×2) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="bg-surface-container-lowest border border-surface-container-high/80 rounded-2xl p-4 sm:p-5 space-y-3.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-full bg-surface-container shrink-0" />
                <div className="space-y-1.5">
                  <div className="h-4 w-28 bg-surface-container-high rounded" />
                  <div className="h-3 w-24 bg-surface-container rounded" />
                </div>
              </div>
              <div className="h-5 w-16 bg-surface-container rounded-md shrink-0" />
            </div>

            <div className="space-y-3 py-1">
              <div className="space-y-1.5">
                <div className="flex justify-between items-baseline">
                  <div className="h-3 w-24 bg-surface-container rounded" />
                  <div className="h-6 w-24 bg-surface-container-high rounded-lg" />
                </div>
                <div className="h-1.5 w-full bg-surface-container rounded-full" />
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 pt-1">
                {[0, 1, 2, 3].map((cell) => (
                  <div key={cell} className="space-y-1">
                    <div className="h-2.5 w-14 bg-surface-container/80 rounded" />
                    <div className="h-3.5 w-20 bg-surface-container-high/80 rounded" />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2.5 border-t border-surface-container-low">
              <div className="h-4 w-20 bg-surface-container rounded" />
              <div className="h-7 w-20 bg-primary/20 rounded-lg" />
            </div>
          </div>
        ))}
      </div>

      {/* Paginación */}
      <div className="flex items-center justify-between pt-4 border-t border-surface-container-high/50">
        <div className="h-4 w-44 bg-surface-container rounded" />
        <div className="flex items-center gap-2">
          <div className="h-8 w-20 bg-surface-container-lowest border border-surface-container-high/70 rounded-lg" />
          <div className="h-4 w-10 bg-surface-container rounded" />
          <div className="h-8 w-20 bg-surface-container-lowest border border-surface-container-high/70 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. SKELETON CONTACTOS
// ─────────────────────────────────────────────────────────────────────────────
export function SkeletonContactos() {
  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 skeleton-shimmer" aria-busy="true" aria-label="Cargando contactos">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-surface-container-high/60">
        <div className="space-y-1.5 min-w-0">
          <div className="h-7 w-36 bg-surface-container-high rounded-xl" />
          <div className="h-3.5 w-72 max-w-full bg-surface-container rounded-md" />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="h-9 flex-1 sm:flex-initial sm:w-28 bg-surface-container-lowest border border-surface-container-high/80 rounded-xl" />
          <div className="h-9 flex-1 sm:flex-initial sm:w-36 bg-primary/20 rounded-xl" />
        </div>
      </div>

      {/* Filtros + Buscador + Switcher */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="h-9 w-full md:w-80 bg-surface-container-low rounded-xl" />
        <div className="flex items-center gap-2">
          <div className="h-9 flex-1 md:w-64 bg-surface-container-lowest border border-surface-container-high/80 rounded-xl" />
          <div className="h-9 w-[68px] bg-surface-container-low rounded-xl shrink-0" />
        </div>
      </div>

      {/* Grid de Tarjetas de Contacto */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="bg-surface-container-lowest border border-surface-container-high/80 rounded-2xl p-4 sm:p-5 space-y-3.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-surface-container shrink-0" />
                <div className="space-y-1.5">
                  <div className="h-4 w-32 bg-surface-container-high rounded" />
                  <div className="h-3 w-24 bg-surface-container rounded" />
                </div>
              </div>
              <div className="h-5 w-16 bg-surface-container rounded-md shrink-0" />
            </div>

            <div className="space-y-2 py-1">
              <div className="flex justify-between items-baseline">
                <div className="h-3 w-20 bg-surface-container rounded" />
                <div className="h-5 w-24 bg-surface-container-high rounded" />
              </div>
              <div className="h-3 w-44 bg-surface-container/80 rounded" />
            </div>

            <div className="flex items-center justify-between pt-2.5 border-t border-surface-container-low">
              <div className="h-4 w-20 bg-surface-container rounded" />
              <div className="flex items-center gap-1.5">
                <div className="h-7 w-7 bg-surface-container rounded-lg" />
                <div className="h-7 w-20 bg-primary/20 rounded-lg" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Paginación */}
      <div className="flex items-center justify-between pt-4 border-t border-surface-container-high/50">
        <div className="h-4 w-44 bg-surface-container rounded" />
        <div className="flex items-center gap-2">
          <div className="h-8 w-20 bg-surface-container-lowest border border-surface-container-high/70 rounded-lg" />
          <div className="h-4 w-10 bg-surface-container rounded" />
          <div className="h-8 w-20 bg-surface-container-lowest border border-surface-container-high/70 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. SKELETON COBROS (PAGOS)
// ─────────────────────────────────────────────────────────────────────────────
export function SkeletonPagos() {
  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 skeleton-shimmer" aria-busy="true" aria-label="Cargando cobros recibidos">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-surface-container-high/60">
        <div className="space-y-1.5 min-w-0">
          <div className="h-7 w-48 max-w-full bg-surface-container-high rounded-xl" />
          <div className="h-3.5 w-72 max-w-full bg-surface-container rounded-md" />
        </div>
        <div className="h-9 w-full sm:w-36 bg-primary/20 rounded-xl shrink-0" />
      </div>

      {/* Filtros + Buscador + Switcher */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="h-9 w-full md:w-96 bg-surface-container-low rounded-xl" />
        <div className="flex items-center gap-2">
          <div className="h-9 flex-1 md:w-64 bg-surface-container-lowest border border-surface-container-high/80 rounded-xl" />
          <div className="h-9 w-[68px] bg-surface-container-low rounded-xl shrink-0" />
        </div>
      </div>

      {/* Grid de Cobros (Avatar + badge rectangular + mini-grilla 2×2) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="bg-surface-container-lowest border border-surface-container-high/80 rounded-2xl p-4 sm:p-5 space-y-3.5"
          >
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-full bg-surface-container shrink-0" />
                <div className="space-y-1.5">
                  <div className="h-4 w-28 bg-surface-container-high rounded" />
                  <div className="h-3 w-24 bg-surface-container rounded" />
                </div>
              </div>
              <div className="h-5 w-16 bg-surface-container rounded-md shrink-0" />
            </div>

            <div className="space-y-3 py-1">
              <div className="flex items-baseline justify-between">
                <div className="h-3 w-24 bg-surface-container rounded" />
                <div className="h-6 w-24 bg-primary/20 rounded-lg" />
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                {[0, 1, 2, 3].map((cell) => (
                  <div key={cell} className="space-y-1">
                    <div className="h-2.5 w-14 bg-surface-container/80 rounded" />
                    <div className="h-3.5 w-20 bg-surface-container-high/80 rounded" />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2.5 border-t border-surface-container-low">
              <div className="h-4 w-24 bg-surface-container rounded" />
              <div className="h-6 w-6 bg-surface-container rounded-lg" />
            </div>
          </div>
        ))}
      </div>

      {/* Paginación */}
      <div className="flex items-center justify-between pt-4 border-t border-surface-container-high/50">
        <div className="h-4 w-44 bg-surface-container rounded" />
        <div className="flex items-center gap-2">
          <div className="h-8 w-20 bg-surface-container-lowest border border-surface-container-high/70 rounded-lg" />
          <div className="h-4 w-10 bg-surface-container rounded" />
          <div className="h-8 w-20 bg-surface-container-lowest border border-surface-container-high/70 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. SKELETON CUENTAS DE DINERO
// ─────────────────────────────────────────────────────────────────────────────
export function SkeletonCuentas() {
  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 skeleton-shimmer" aria-busy="true" aria-label="Cargando cuentas">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-surface-container-high/60">
        <div className="space-y-1.5 min-w-0">
          <div className="h-7 w-48 max-w-full bg-surface-container-high rounded-xl" />
          <div className="h-3.5 w-72 max-w-full bg-surface-container rounded-md" />
        </div>
        <div className="flex items-center gap-2 shrink-0 flex-nowrap">
          <div className="h-9 w-9 sm:w-20 bg-surface-container-lowest border border-surface-container-high/70 rounded-xl" />
          <div className="h-9 w-28 sm:w-32 bg-primary/20 rounded-xl" />
        </div>
      </div>

      {/* Franja de liquidez total disponible */}
      <div className="bg-surface-container-lowest border border-surface-container-high/80 rounded-2xl px-5 py-4 sm:px-6 sm:py-5 shadow-2xs flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2 min-w-0">
          <div className="h-3 w-36 bg-surface-container rounded" />
          <div className="h-8 sm:h-9 w-40 max-w-full bg-surface-container-high rounded-lg" />
        </div>
        <div className="flex flex-wrap items-center gap-5 sm:gap-6 pt-3 sm:pt-0 border-t sm:border-t-0 border-surface-container-high/60 shrink-0">
          <div className="space-y-1.5">
            <div className="h-3 w-20 bg-surface-container rounded" />
            <div className="h-4 w-16 bg-surface-container-high rounded" />
          </div>
          <div className="pl-5 sm:pl-6 border-l border-surface-container-high/70 space-y-1.5">
            <div className="h-3 w-16 bg-surface-container rounded" />
            <div className="h-4 w-28 bg-surface-container-high rounded" />
          </div>
        </div>
      </div>

      {/* Selector Activas / Archivadas */}
      <div className="inline-flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-surface-container-high/50">
        <div className="h-7 w-24 rounded-lg bg-surface-container-lowest shadow-2xs" />
        <div className="h-7 w-24 rounded-lg bg-surface-container/60" />
      </div>

      {/* Grid de Tarjetas de Cuenta */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-40 bg-surface-container-lowest/90 rounded-2xl border border-surface-container-high/70 p-4 sm:p-5 flex flex-col justify-between shadow-2xs"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-surface-container" />
                  <div className="h-5 w-32 bg-surface-container-high rounded-md" />
                </div>
                <div className="h-5 w-12 rounded-md bg-surface-container/70 border border-surface-container-high/60" />
              </div>
              <div className="h-7 sm:h-8 w-40 bg-surface-container-high rounded-lg mt-3.5" />
            </div>
            <div className="mt-4 pt-3 border-t border-surface-container-high/40 flex items-center justify-between">
              <div className="h-5 w-20 rounded-md bg-surface-container" />
              <div className="h-4 w-16 rounded bg-primary/20" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. SKELETON MOVIMIENTOS
// ─────────────────────────────────────────────────────────────────────────────
export function SkeletonMovimientos() {
  return (
    <div className="w-full max-w-7xl mx-auto space-y-5 skeleton-shimmer" aria-busy="true" aria-label="Cargando movimientos">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-surface-container-high/60">
        <div className="space-y-1.5 min-w-0">
          <div className="h-8 w-44 max-w-full bg-surface-container-high rounded-xl" />
          <div className="h-3.5 w-60 max-w-full bg-surface-container rounded-md" />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="h-9 flex-1 sm:flex-initial sm:w-48 bg-surface-container-lowest border border-surface-container-high/80 rounded-xl" />
          <div className="h-9 flex-1 sm:flex-initial sm:w-44 bg-primary/20 rounded-xl" />
        </div>
      </div>

      {/* Franja compacta de movimientos recurrentes */}
      <div className="bg-surface-container-lowest border border-surface-container-high/80 rounded-2xl px-4 py-3 flex items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-primary/15 shrink-0" />
          <div className="h-4 w-44 max-w-full bg-surface-container-high rounded-md" />
        </div>
        <div className="h-7 w-20 bg-surface-container-low rounded-lg shrink-0" />
      </div>

      {/* Barra de Filtros, Búsqueda y Switcher */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex lg:inline-flex items-center gap-1 bg-surface-container-low p-1 rounded-xl">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`h-7 flex-1 lg:flex-initial lg:w-20 rounded-lg shrink-0 ${
                i === 1 ? "bg-surface-container-lowest shadow-2xs" : "bg-surface-container/60"
              }`}
            />
          ))}
          <div className="hidden lg:block h-7 w-20 bg-surface-container/60 rounded-lg shrink-0" />
          <div className="hidden lg:block h-7 w-20 bg-surface-container/60 rounded-lg shrink-0" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-9 flex-1 lg:w-64 bg-surface-container-lowest border border-surface-container-high/80 rounded-xl" />
          <div className="hidden sm:block h-9 w-[68px] bg-surface-container-low rounded-xl shrink-0" />
        </div>
      </div>

      {/* Grid de Movimientos (vista feed por defecto) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="bg-surface-container-lowest border border-surface-container-high/80 rounded-2xl p-4 shadow-xs flex flex-col justify-between gap-3 min-w-0"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-surface-container shrink-0" />
                <div className="space-y-1.5 min-w-0">
                  <div className="h-4 w-28 sm:w-32 max-w-full bg-surface-container-high rounded" />
                  <div className="h-3 w-24 max-w-full bg-surface-container rounded" />
                </div>
              </div>
              <div className="h-5 w-20 bg-surface-container-high rounded shrink-0" />
            </div>
            <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-surface-container-low">
              <div className="h-5 w-20 bg-surface-container rounded-full" />
              <div className="h-3 w-16 bg-surface-container/80 rounded" />
            </div>
          </div>
        ))}
      </div>

      {/* Paginación */}
      <div className="flex items-center justify-between pt-2">
        <div className="h-3.5 w-44 bg-surface-container rounded" />
        <div className="flex gap-2">
          <div className="h-8 w-8 rounded-xl bg-surface-container-low" />
          <div className="h-8 w-8 rounded-xl bg-surface-container-low" />
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 8. SKELETON CONFIGURACIÓN
// ─────────────────────────────────────────────────────────────────────────────
export function SkeletonConfiguracion() {
  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 skeleton-shimmer" aria-busy="true" aria-label="Cargando configuración">
      {/* Header */}
      <div className="pb-4 border-b border-surface-container-high/60 space-y-1.5">
        <div className="h-8 w-48 max-w-full bg-surface-container-high rounded-xl" />
        <div className="h-3.5 w-80 max-w-full bg-surface-container rounded-md" />
      </div>

      {/* Layout de 4 tarjetas unificadas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 w-full">
        {/* Card 1: Espacio activo (ancho completo) */}
        <div className="lg:col-span-2 bg-surface-container-lowest rounded-2xl border border-surface-container-high/80 shadow-xs overflow-hidden">
          <div className="px-4 py-3 border-b border-surface-container-low bg-primary/5 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-primary/15 shrink-0" />
            <div className="space-y-1 min-w-0">
              <div className="h-4 w-36 bg-surface-container-high rounded" />
              <div className="h-3 w-56 max-w-full bg-surface-container rounded" />
            </div>
          </div>
          <div className="p-4 sm:p-5 space-y-5">
            {/* Nombre + Guardar */}
            <div className="space-y-2">
              <div className="h-3 w-28 bg-surface-container rounded" />
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="h-10 flex-1 bg-surface-container-low rounded-xl" />
                <div className="h-10 w-full sm:w-28 bg-primary/20 rounded-xl shrink-0" />
              </div>
            </div>
            {/* Enfoque (3 tarjetas) */}
            <div className="space-y-2">
              <div className="h-3 w-24 bg-surface-container rounded" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className={`h-20 rounded-xl border p-3.5 flex flex-col justify-between ${
                      idx === 0
                        ? "border-primary/30 bg-primary/5"
                        : "border-surface-container-high/70 bg-surface-container-low/40"
                    }`}
                  >
                    <div className="h-4 w-24 bg-surface-container-high rounded" />
                    <div className="h-3 w-full bg-surface-container rounded" />
                  </div>
                ))}
              </div>
            </div>
            {/* Moneda y Zona horaria */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-2">
                <div className="h-3 w-20 bg-surface-container rounded" />
                <div className="h-10 w-full bg-surface-container-low rounded-xl" />
              </div>
              <div className="space-y-2">
                <div className="h-3 w-28 bg-surface-container rounded" />
                <div className="h-10 w-full bg-surface-container-low rounded-xl" />
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Color de acento */}
        <div className="bg-surface-container-lowest rounded-2xl border border-surface-container-high/80 shadow-xs overflow-hidden">
          <div className="px-4 py-3 border-b border-surface-container-low bg-surface-container-low/40 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-primary/15 shrink-0" />
            <div className="space-y-1 min-w-0">
              <div className="h-4 w-36 bg-surface-container-high rounded" />
              <div className="h-3 w-52 max-w-full bg-surface-container rounded" />
            </div>
          </div>
          <div className="p-4 sm:p-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-11 rounded-xl bg-surface-container-low border border-surface-container-high/60" />
              ))}
            </div>
          </div>
        </div>

        {/* Card 3: Parámetros de préstamos */}
        <div className="bg-surface-container-lowest rounded-2xl border border-surface-container-high/80 shadow-xs overflow-hidden">
          <div className="px-4 py-3 border-b border-surface-container-low bg-surface-container-low/40 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 shrink-0" />
            <div className="space-y-1 min-w-0">
              <div className="h-4 w-48 bg-surface-container-high rounded" />
              <div className="h-3 w-56 max-w-full bg-surface-container rounded" />
            </div>
          </div>
          <div className="p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="h-10 flex-1 bg-surface-container-low rounded-xl" />
              <div className="h-10 w-full sm:w-28 bg-primary/20 rounded-xl shrink-0" />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-7 w-12 rounded-full bg-surface-container-low border border-surface-container-high/60" />
              ))}
            </div>
          </div>
        </div>

        {/* Card 4: Privacidad y cuenta (ancho completo) */}
        <div className="lg:col-span-2 bg-surface-container-lowest rounded-2xl border border-surface-container-high/80 shadow-xs overflow-hidden">
          <div className="px-4 py-3 border-b border-surface-container-low bg-error/5 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-error/15 shrink-0" />
            <div className="space-y-1 min-w-0">
              <div className="h-4 w-40 bg-surface-container-high rounded" />
              <div className="h-3 w-60 max-w-full bg-surface-container rounded" />
            </div>
          </div>
          <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="h-4 w-44 max-w-full bg-surface-container-high rounded" />
              <div className="h-3 w-72 max-w-full bg-surface-container rounded" />
            </div>
            <div className="h-9 w-full sm:w-40 rounded-xl bg-error/15 shrink-0" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 9. SKELETON ESPACIOS DE TRABAJO
// ─────────────────────────────────────────────────────────────────────────────
export function SkeletonEspacios() {
  return (
    <div
      className="min-h-dvh w-full flex flex-col justify-between overflow-x-hidden relative bg-surface text-on-surface antialiased skeleton-shimmer"
      aria-busy="true"
      aria-label="Cargando espacios"
    >
      {/* ─── Cabecera superior idéntica a la vista real (h-16, controles h-9) ─── */}
      <header className="w-full h-16 shrink-0 border-b border-surface-container-high/60 bg-surface-container-lowest/85 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-surface-container" />
            <div className="h-5 w-16 bg-surface-container-high rounded-md" />
          </div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-surface-container-low border border-surface-container-high/60" />
            <span className="h-4 w-px bg-surface-container-high/80" aria-hidden="true" />
            <div className="h-9 w-9 sm:w-40 rounded-xl bg-surface-container-low border border-surface-container-high/60" />
            <div className="w-9 h-9 rounded-xl bg-surface-container-low border border-surface-container-high/60" />
          </div>
        </div>
      </header>

      {/* ─── Main Content (Hero editorial + grilla responsiva) ─── */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 flex flex-col items-center justify-center">
        {/* Encabezado centrado */}
        <div className="text-center max-w-xl mx-auto mb-8 sm:mb-10 flex flex-col items-center space-y-2.5 w-full">
          <div className="h-4 w-36 rounded-full bg-primary/10" />
          <div className="h-8 sm:h-9 w-64 sm:w-80 max-w-full rounded-xl bg-surface-container-high" />
          <div className="h-4 w-72 sm:w-96 max-w-full rounded-md bg-surface-container" />
        </div>

        {/* Grilla responsiva de tarjetas */}
        <div className="w-full max-w-5xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="bg-surface-container-lowest rounded-2xl sm:rounded-3xl border border-surface-container-high/80 p-5 sm:p-6 flex flex-col justify-between min-h-[184px] shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/15" />
                  <div className="h-6 w-24 rounded-full bg-surface-container-low border border-surface-container-high/60" />
                </div>
                <div className="h-5 w-40 rounded-md bg-surface-container-high mt-4" />
                <div className="h-3.5 w-44 rounded bg-surface-container mt-2" />
              </div>
              <div className="pt-3.5 mt-5 border-t border-surface-container-low flex items-center justify-between">
                <div className="h-3 w-24 rounded bg-surface-container" />
                <div className="h-3.5 w-16 rounded bg-primary/20" />
              </div>
            </div>
          ))}

          {/* "+ Crear nuevo espacio" Card Skeleton */}
          <div className="rounded-2xl sm:rounded-3xl border-2 border-dashed border-surface-container-high/90 bg-surface-container-lowest/50 p-5 sm:p-6 flex flex-col items-center justify-center text-center min-h-[184px]">
            <div className="w-10 h-10 rounded-xl bg-surface-container mb-3" />
            <div className="h-4 w-36 rounded bg-surface-container-high mb-2" />
            <div className="h-3 w-48 rounded bg-surface-container" />
          </div>
        </div>
      </main>

      {/* ─── Footer Skeleton (h-12) ─── */}
      <footer className="w-full h-12 shrink-0 px-4 sm:px-6 lg:px-10 border-t border-surface-container-high/50 bg-surface-container-lowest/80 flex items-center">
        <div className="max-w-6xl mx-auto w-full flex items-center justify-between">
          <div className="h-3 w-56 rounded bg-surface-container" />
          <div className="h-3 w-12 rounded bg-surface-container hidden sm:block" />
        </div>
      </footer>
    </div>
  );
}
