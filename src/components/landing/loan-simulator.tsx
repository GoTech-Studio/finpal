"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { AlertTriangle, ArrowRight, Calculator, Check, Scale } from "lucide-react";
import { useLandingLegal } from "./landing-legal-provider";

export function LoanSimulator() {
  const { openLegal } = useLandingLegal();
  const [simMonto, setSimMonto] = useState<number>(1000);
  const [simTasa, setSimTasa] = useState<number>(3);
  const [simPlazo, setSimPlazo] = useState<number>(6);
  const [simModalidad, setSimModalidad] = useState<"solo_interes" | "frances">("solo_interes");

  const simResultado = useMemo(() => {
    const P = Math.max(1, simMonto);
    const r = Math.max(0.1, simTasa) / 100;
    const n = Math.max(1, simPlazo);

    if (simModalidad === "solo_interes") {
      const interesMensual = P * r;
      const interesTotal = interesMensual * n;
      const totalRecuperar = P + interesTotal;
      return {
        cuota: interesMensual,
        cuotaLabel: "Interés mensual a cobrar",
        interesTotal,
        totalRecuperar,
        abonoCapital: 0,
      };
    }

    const factor = Math.pow(1 + r, n);
    const cuotaFrancesa = (P * (r * factor)) / (factor - 1);
    const totalRecuperar = cuotaFrancesa * n;
    const interesTotal = totalRecuperar - P;
    return {
      cuota: cuotaFrancesa,
      cuotaLabel: "Cuota fija mensual (Capital + Interés)",
      interesTotal,
      totalRecuperar,
      abonoCapital: P / n,
    };
  }, [simMonto, simTasa, simPlazo, simModalidad]);

  const registerHref = `/registrarse?monto=${simMonto}&tasa=${simTasa}&plazo=${simPlazo}&modalidad=${simModalidad}`;
  const capitalPct = (simMonto / simResultado.totalRecuperar) * 100;
  const interestPct = (simResultado.interesTotal / simResultado.totalRecuperar) * 100;

  return (
    <motion.section
      className="w-full py-16 sm:py-20 bg-surface-container-low/50 border-b border-surface-container-high/50 scroll-mt-20"
      id="simulador"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, ease: "easeOut" }}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="text-center max-w-2xl mx-auto mb-9 sm:mb-11">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full badge-emerald text-xs font-semibold mb-3">
            <Calculator className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Simulador en vivo</span>
          </span>
          <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-on-surface tracking-tight text-balance">
            Proyecta tu cobro en segundos
          </h2>
          <p className="text-sm sm:text-base text-on-surface-variant mt-2 leading-relaxed">
            Ajusta monto, tasa y plazo para conocer tu cuota y ganancia total antes de prestar.
          </p>
        </div>

        <div className="bg-surface-container-lowest border border-surface-container-high/80 rounded-3xl p-4 sm:p-7 lg:p-8 shadow-xl shadow-on-surface/[0.04] dark:shadow-black/25 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Controles de Simulación */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            {/* Selector de modalidad */}
            <div
              className="grid grid-cols-2 gap-1.5 p-1 bg-surface-container-low rounded-xl border border-surface-container-high/50"
              role="group"
              aria-label="Modalidad de cálculo"
            >
              <button
                type="button"
                aria-pressed={simModalidad === "solo_interes"}
                onClick={() => setSimModalidad("solo_interes")}
                className={`min-h-[40px] py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  simModalidad === "solo_interes"
                    ? "bg-surface-container-lowest text-primary shadow-xs font-bold"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                Solo interés mensual
              </button>
              <button
                type="button"
                aria-pressed={simModalidad === "frances"}
                onClick={() => setSimModalidad("frances")}
                className={`min-h-[40px] py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  simModalidad === "frances"
                    ? "bg-surface-container-lowest text-primary shadow-xs font-bold"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                Cuota fija (Francés)
              </button>
            </div>

            {/* Capital prestado */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="sim-monto-range" className="text-sm font-semibold text-on-surface">
                  Capital prestado
                </label>
                <div className="flex items-center gap-1.5">
                  <span className="text-primary font-bold text-sm" aria-hidden="true">
                    $
                  </span>
                  <input
                    id="sim-monto-number"
                    type="number"
                    min={50}
                    max={100000}
                    step={50}
                    value={simMonto}
                    aria-label="Capital prestado en monto exacto"
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (!Number.isNaN(val)) setSimMonto(Math.max(50, Math.min(100000, val)));
                    }}
                    className="w-28 h-9 text-right font-heading text-primary font-bold text-base sm:text-sm tabular-nums bg-surface-container-low/80 border border-surface-container-high/80 rounded-xl px-2.5 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25"
                  />
                </div>
              </div>

              <input
                id="sim-monto-range"
                type="range"
                min="100"
                max="20000"
                step="50"
                value={Math.min(20000, simMonto)}
                aria-valuetext={`${simMonto.toLocaleString("en-US")} dólares`}
                onChange={(e) => setSimMonto(Number(e.target.value))}
                className="w-full accent-primary h-2 bg-surface-container-high rounded-lg cursor-pointer"
              />

              {/* Presets rápidos de monto */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[500, 1000, 2500, 5000, 10000].map((preset) => (
                    <motion.button
                      key={preset}
                      type="button"
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setSimMonto(preset)}
                      className={`min-h-[32px] px-2.5 rounded-lg text-xs font-mono font-semibold tabular-nums transition-colors cursor-pointer ${
                        simMonto === preset
                          ? "bg-primary text-on-primary font-bold shadow-2xs"
                          : "bg-surface-container text-on-surface-variant hover:text-on-surface"
                      }`}
                    >
                      ${preset.toLocaleString("en-US")}
                    </motion.button>
                  ))}
                </div>
                {simMonto > 20000 && (
                  <span className="text-[11px] font-mono text-on-surface-variant">
                    Monto personalizado
                  </span>
                )}
              </div>
            </div>

            {/* Tasa de interés mensual */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="sim-tasa-range" className="text-sm font-semibold text-on-surface">
                  Tasa de interés mensual
                </label>
                <span className="font-heading text-primary font-extrabold text-base tabular-nums">
                  {simTasa}% mes
                </span>
              </div>

              <input
                id="sim-tasa-range"
                type="range"
                min="1"
                max="20"
                step="0.5"
                value={simTasa}
                aria-valuetext={`${simTasa} por ciento mensual`}
                onChange={(e) => setSimTasa(Number(e.target.value))}
                className="w-full accent-primary h-2 bg-surface-container-high rounded-lg cursor-pointer"
              />

              <div className="flex items-center justify-between gap-2">
                {simTasa <= 3 ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg">
                    <Check className="w-3 h-3 stroke-[3] shrink-0" />
                    Tope legal Bolivia (≤ 3% mes)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-amber-700 dark:text-amber-400 bg-amber-500/12 px-2.5 py-1 rounded-lg">
                    <AlertTriangle className="w-3 h-3 shrink-0" />
                    Excede tope legal Bolivia (&gt; 3%)
                  </span>
                )}
              </div>

              {/* Aviso legal sintético y conciso (Bolivia Art. 409) */}
              <AnimatePresence>
                {simTasa > 3 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, y: -4 }}
                    animate={{ opacity: 1, height: "auto", y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -4 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                    className="overflow-hidden"
                  >
                    <div className="rounded-xl p-3 bg-amber-500/10 border border-amber-500/25 text-amber-900 dark:text-amber-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="flex items-start sm:items-center gap-2 min-w-0">
                        <Scale className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
                        <p className="text-xs leading-relaxed">
                          <span className="font-bold">Art. 409 Código Civil (Bolivia):</span> fija un tope máx. de <b>3% mensual</b>. FinPal solo calcula; tasas mayores son responsabilidad del usuario (
                          <button
                            type="button"
                            onClick={() => openLegal("terminos")}
                            className="underline font-bold hover:text-amber-950 dark:hover:text-amber-100 cursor-pointer"
                          >
                            Términos §2
                          </button>
                          ).
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSimTasa(3)}
                        className="shrink-0 min-h-[32px] px-3 py-1 rounded-lg text-xs font-mono font-bold bg-amber-500/20 hover:bg-amber-500/30 text-amber-950 dark:text-amber-100 transition-colors cursor-pointer self-start sm:self-center"
                      >
                        Fijar al 3%
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Plazo */}
            <div className="space-y-2">
              <span className="block text-sm font-semibold text-on-surface">Plazo estimado</span>
              <div className="grid grid-cols-4 gap-2" role="group" aria-label="Plazo en meses">
                {[3, 6, 12, 24].map((meses) => (
                  <motion.button
                    key={meses}
                    type="button"
                    aria-pressed={simPlazo === meses}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setSimPlazo(meses)}
                    className={`min-h-[40px] rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      simPlazo === meses
                        ? "bg-primary text-on-primary font-bold shadow-xs"
                        : "bg-surface-container text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    {meses} meses
                  </motion.button>
                ))}
              </div>
            </div>
          </div>

          {/* Resultados */}
          <div className="lg:col-span-5 bg-surface-container-low/90 p-5 sm:p-6 rounded-2xl border border-surface-container-high/70 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-surface-container-lowest border border-surface-container-high/60 shadow-2xs">
                <p className="text-xs text-on-surface-variant font-medium">
                  {simResultado.cuotaLabel}
                </p>
                <p className="font-heading text-3xl sm:text-[2rem] font-extrabold text-on-surface mt-1 tabular-nums tracking-tight">
                  ${simResultado.cuota.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>

              <div className="space-y-2.5 text-sm">
                {simModalidad === "frances" && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-on-surface-variant">Capital promedio/mes</span>
                    <span className="font-semibold text-on-surface tabular-nums">
                      ${simResultado.abonoCapital.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-on-surface-variant">Interés total a ganar</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    +${simResultado.interesTotal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 font-bold pt-2.5 border-t border-surface-container-high/60">
                  <span className="text-on-surface">Total a recuperar</span>
                  <span className="text-primary text-base font-heading font-extrabold tabular-nums">
                    ${simResultado.totalRecuperar.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Barra visual dinámica de proporción capital vs interés */}
              <div className="pt-1 space-y-2">
                <div className="h-2.5 w-full rounded-full bg-surface-container-high overflow-hidden flex">
                  <div
                    className="h-full bg-primary transition-all duration-300"
                    style={{ width: `${capitalPct}%` }}
                  />
                  <div
                    className="h-full bg-emerald-400 dark:bg-emerald-300 transition-all duration-300"
                    style={{ width: `${interestPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-on-surface-variant font-mono tabular-nums">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-primary" />
                    Cap: ${simMonto.toLocaleString("en-US")}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 dark:bg-emerald-300" />
                    Int: +${simResultado.interesTotal.toFixed(0)}
                  </span>
                </div>
              </div>
            </div>

            <motion.div whileHover={{ scale: 1.015 }} whileTap={{ scale: 0.985 }}>
              <Link
                href={registerHref}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-semibold text-sm transition-all cursor-pointer text-center shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <span>Registrar este préstamo</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
