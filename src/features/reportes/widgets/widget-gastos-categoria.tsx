"use client";

import { Tag } from "lucide-react";
import { money } from "@/lib/dashboard-context";

export interface ExpenseCategoryItem {
  nombre: string;
  total: number;
  count: number;
  pct: number;
  color: string;
}

export function WidgetGastosCategoria({
  expensesByCategory,
  totalGastos,
}: {
  expensesByCategory: ExpenseCategoryItem[];
  totalGastos: number;
}) {
  return (
    <div className="bg-surface-container-lowest rounded-2xl border border-surface-container-high/80 shadow-xs overflow-hidden h-full flex flex-col min-w-0">
      <div className="px-4 py-3 bg-gradient-to-r from-rose-500/[0.08] via-rose-500/[0.02] to-transparent border-b border-surface-container-low flex items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-xl kpi-icon-rose flex items-center justify-center shrink-0">
            <Tag className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <h2 className="font-heading text-sm sm:text-base font-bold text-on-surface whitespace-nowrap truncate">
              Gastos por Categoría
            </h2>
            <p className="hidden sm:block text-[11px] text-on-surface-variant truncate">
              Distribución de salidas en el período activo.
            </p>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300 font-mono tabular-nums whitespace-nowrap shrink-0">
          {money(totalGastos)}
        </span>
      </div>

      <div className="p-4 sm:p-5 flex-1 min-w-0">
        {expensesByCategory.length === 0 ? (
          <div className="text-center py-8 text-xs text-on-surface-variant">
            No hay gastos registrados en el período seleccionado.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
          {expensesByCategory.slice(0, 6).map((cat) => (
            <div key={cat.nombre} className="space-y-1.5 min-w-0">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                    aria-hidden="true"
                  />
                  <span className="text-on-surface font-bold truncate">{cat.nombre}</span>
                  <span className="text-[10px] text-on-surface-variant font-normal shrink-0">
                    ({cat.count})
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-xs font-extrabold text-on-surface tabular-nums">
                    {money(cat.total)}
                  </span>
                  <span
                    className="text-[10px] font-bold w-9 text-right font-mono tabular-nums"
                    style={{ color: cat.color }}
                  >
                    {cat.pct.toFixed(0)}%
                  </span>
                </div>
              </div>
              <div className="w-full h-2 bg-surface-container-low rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500 ease-out"
                  style={{
                    width: `${Math.min(100, Math.max(0, cat.pct))}%`,
                    backgroundColor: cat.color,
                  }}
                />
              </div>
            </div>
          ))}
          </div>
        )}
      </div>
    </div>
  );
}
