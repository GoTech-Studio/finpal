"use client";

import { BarChart3 } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { money } from "@/lib/dashboard-context";

export interface IngresoGastoMensualItem {
  periodo: string;
  ingresos: number;
  gastos: number;
  balance: number;
}

export function WidgetIngresosVsGastos({
  data,
  mounted,
}: {
  data: IngresoGastoMensualItem[];
  mounted: boolean;
}) {
  const balanceTotal = data.reduce((sum, item) => sum + item.balance, 0);
  const isPositive = balanceTotal >= 0;

  return (
    <div className="bg-surface-container-lowest rounded-2xl border border-surface-container-high/80 shadow-xs overflow-hidden flex flex-col min-w-0">
      <div className="px-4 py-3 bg-gradient-to-r from-emerald-500/[0.08] via-emerald-500/[0.02] to-transparent border-b border-surface-container-low flex items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-xl kpi-icon-emerald flex items-center justify-center shrink-0">
            <BarChart3 className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <h2 className="font-heading text-sm sm:text-base font-bold text-on-surface whitespace-nowrap truncate">
              Ingresos vs Gastos
            </h2>
            <p className="hidden sm:block text-[11px] text-on-surface-variant truncate">
              Comparativa de entradas y salidas en los últimos meses.
            </p>
          </div>
        </div>
        {data.length > 0 && (
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono tabular-nums whitespace-nowrap shrink-0 ${
              isPositive
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
            }`}
          >
            {isPositive ? "+" : ""}
            {money(balanceTotal)}
          </span>
        )}
      </div>

      <div className="w-full h-72 sm:h-80 p-4 sm:p-5">
        {!mounted ? (
          <div className="w-full h-full flex items-center justify-center text-xs text-on-surface-variant">
            Cargando gráfico...
          </div>
        ) : data.length === 0 ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 bg-surface-container-low/40 rounded-xl border border-dashed border-surface-container-high">
            <BarChart3 className="w-8 h-8 text-on-surface-variant/50 mb-2" />
            <p className="text-xs font-semibold text-on-surface">
              Aún no hay ingresos o gastos en este período
            </p>
            <p className="text-[11px] text-on-surface-variant mt-0.5 max-w-sm">
              Registra movimientos para comparar tu flujo mensual de entradas y salidas.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.15} />
              <XAxis
                dataKey="periodo"
                tick={{ fontSize: 11, fill: "currentColor" }}
                className="text-on-surface-variant"
                tickLine={false}
                axisLine={{ opacity: 0.2 }}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "currentColor" }}
                className="text-on-surface-variant"
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}`}
              />
              <Tooltip
                formatter={(val, name) => [
                  money(Number(val)),
                  name === "ingresos" ? "Ingresos" : "Gastos",
                ]}
                contentStyle={{
                  backgroundColor: "var(--color-surface-container-lowest, #fff)",
                  borderRadius: "0.75rem",
                  borderColor: "var(--color-surface-container-high, #e5e7eb)",
                  fontSize: "12px",
                  fontWeight: 600,
                  color: "var(--color-on-surface, #1f2937)",
                }}
                cursor={{ fill: "rgba(16, 185, 129, 0.06)" }}
              />
              <Bar
                dataKey="ingresos"
                name="ingresos"
                fill="#10b981"
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
              />
              <Bar
                dataKey="gastos"
                name="gastos"
                fill="#f43f5e"
                radius={[6, 6, 0, 0]}
                maxBarSize={36}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
