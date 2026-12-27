"use client";

import { WalletCards, Scale, HandCoins, TrendingUp } from "lucide-react";
import { money } from "@/lib/dashboard-context";

export interface WidgetKpiResumenMetrics {
  totalLiquidez: number;
  activeAccountsCount: number;
  totalIngresos: number;
  totalGastos: number;
  resultadoNeto: number;
  totalSaldoPendiente: number;
  recoveryRate: number;
  totalInteresCobrado: number;
  interesMensualEstimado: number;
  capitalEnMora: number;
  moraCount: number;
}

export function WidgetKpiResumen({
  metrics,
}: {
  metrics: WidgetKpiResumenMetrics;
}) {
  const isPositiveNeto = metrics.resultadoNeto >= 0;
  const hasMora = metrics.capitalEnMora > 0;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 min-w-0">
      {/* Card 1: Liquidez */}
      <div className="bg-surface-container-lowest bg-gradient-to-br from-emerald-500/[0.08] via-emerald-500/[0.02] to-transparent rounded-2xl p-3.5 sm:p-5 border border-surface-container-high/80 shadow-xs hover:border-emerald-500/45 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-2.5 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] sm:text-[11px] text-on-surface-variant font-bold uppercase tracking-wider whitespace-nowrap truncate">
            Liquidez
          </span>
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl kpi-icon-emerald flex items-center justify-center shrink-0">
            <WalletCards className="w-4 h-4" />
          </div>
        </div>
        <div className="min-w-0">
          <div className="font-mono text-lg sm:text-2xl font-extrabold text-on-surface tracking-tight tabular-nums truncate">
            {money(metrics.totalLiquidez)}
          </div>
          <p className="text-[10px] sm:text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold mt-1 truncate">
            {metrics.activeAccountsCount} {metrics.activeAccountsCount === 1 ? "cuenta activa" : "cuentas activas"}
          </p>
        </div>
      </div>

      {/* Card 2: Balance neto */}
      <div
        className={`bg-surface-container-lowest bg-gradient-to-br rounded-2xl p-3.5 sm:p-5 border shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-2.5 min-w-0 ${
          isPositiveNeto
            ? "from-blue-500/[0.08] via-blue-500/[0.02] to-transparent border-surface-container-high/80 hover:border-blue-500/45"
            : "from-rose-500/[0.09] via-rose-500/[0.02] to-transparent border-rose-500/35 hover:border-rose-500/55"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] sm:text-[11px] text-on-surface-variant font-bold uppercase tracking-wider whitespace-nowrap truncate">
            Balance neto
          </span>
          <div
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0 ${
              isPositiveNeto ? "kpi-icon-blue" : "kpi-icon-rose"
            }`}
          >
            <Scale className="w-4 h-4" />
          </div>
        </div>
        <div className="min-w-0">
          <div
            className={`font-mono text-lg sm:text-2xl font-extrabold tracking-tight tabular-nums truncate ${
              isPositiveNeto ? "text-primary" : "text-rose-600 dark:text-rose-400"
            }`}
          >
            {isPositiveNeto ? "+" : ""}
            {money(metrics.resultadoNeto)}
          </div>
          <p className="text-[10px] sm:text-[11px] text-on-surface-variant mt-1 font-medium truncate">
            Ing. {money(metrics.totalIngresos)} · Gas. {money(metrics.totalGastos)}
          </p>
        </div>
      </div>

      {/* Card 3: Por cobrar */}
      <div className="bg-surface-container-lowest bg-gradient-to-br from-amber-500/[0.08] via-amber-500/[0.02] to-transparent rounded-2xl p-3.5 sm:p-5 border border-surface-container-high/80 shadow-xs hover:border-amber-500/45 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-2.5 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] sm:text-[11px] text-on-surface-variant font-bold uppercase tracking-wider whitespace-nowrap truncate">
            Por cobrar
          </span>
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl kpi-icon-amber flex items-center justify-center shrink-0">
            <HandCoins className="w-4 h-4" />
          </div>
        </div>
        <div className="min-w-0">
          <div className="font-mono text-lg sm:text-2xl font-extrabold text-on-surface tracking-tight tabular-nums truncate">
            {money(metrics.totalSaldoPendiente)}
          </div>
          <p className="text-[10px] sm:text-[11px] text-amber-700 dark:text-amber-400 font-semibold mt-1 truncate">
            {metrics.recoveryRate.toFixed(0)}% recuperado
          </p>
        </div>
      </div>

      {/* Card 4: Intereses */}
      <div className="bg-surface-container-lowest bg-gradient-to-br from-teal-500/[0.08] via-teal-500/[0.02] to-transparent rounded-2xl p-3.5 sm:p-5 border border-surface-container-high/80 shadow-xs hover:border-teal-500/45 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-2.5 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] sm:text-[11px] text-on-surface-variant font-bold uppercase tracking-wider whitespace-nowrap truncate">
            Intereses
          </span>
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl kpi-icon-teal flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>
        <div className="min-w-0">
          <div className="font-mono text-lg sm:text-2xl font-extrabold text-on-surface tracking-tight tabular-nums truncate">
            {money(metrics.totalInteresCobrado)}
          </div>
          <p className="text-[10px] sm:text-[11px] mt-1 font-semibold truncate">
            {hasMora ? (
              <span className="text-rose-600 dark:text-rose-400">
                Mora: {money(metrics.capitalEnMora)} ({metrics.moraCount})
              </span>
            ) : (
              <span className="text-teal-700 dark:text-teal-400">
                +{money(metrics.interesMensualEstimado)} / mes
              </span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
