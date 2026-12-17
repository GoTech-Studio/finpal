"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  Banknote,
  Calculator,
  Check,
  CheckCircle2,
  Landmark,
  LogIn,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { FinPalLogo } from "@/components/finpal-logo";
import { ContactAvatar } from "@/components/contact-avatar";
import { borrowers } from "./landing-data";

const tabLabels = {
  resumen: "Resumen",
  prestamos: "Préstamos",
  recibo: "Recibo",
} as const;

type MockTabKey = keyof typeof tabLabels;

export function HeroSection() {
  const [mockTab, setMockTab] = useState<MockTabKey>("resumen");

  return (
    <div className="relative w-full overflow-hidden border-b border-surface-container-high/50 bg-surface">
      {/* Luz ambiental radial sutil + textura arquitectónica ligera */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_70%_50%_at_50%_-8%,rgba(0,105,72,0.12),transparent_70%)] dark:bg-[radial-gradient(ellipse_70%_50%_at_50%_-8%,rgba(16,185,129,0.15),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.045] [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] [background-size:52px_52px] [mask-image:radial-gradient(ellipse_65%_55%_at_50%_18%,#000_25%,transparent_80%)]"
      />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pt-12 sm:pt-16 lg:pt-20 pb-16 sm:pb-24 relative z-10">
        {/* ─── BLOQUE EDITORIAL CENTRADO ─── */}
        <motion.div
          className="max-w-3xl mx-auto text-center flex flex-col items-center"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-lowest/90 border border-surface-container-high/80 shadow-2xs text-xs font-semibold text-on-surface-variant mb-6">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span>Cuentas, préstamos y ventas a crédito</span>
          </div>

          <h1 className="font-heading text-[2.15rem] sm:text-5xl lg:text-[3.7rem] font-extrabold tracking-[-0.03em] leading-[1.06] text-on-surface text-balance">
            Tus préstamos y ventas en cuotas,{" "}
            <span className="text-primary">bajo control.</span>
          </h1>

          <p className="mt-5 text-base sm:text-lg text-on-surface-variant max-w-xl leading-relaxed">
            Registra dinero prestado o ventas a crédito, controla el saldo real de tus cuentas y cobra a tiempo con recibos digitales.
          </p>

          {/* CTAs centrados */}
          <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto">
            <motion.div whileHover={{ scale: 1.015 }} whileTap={{ scale: 0.985 }} className="w-full sm:w-auto">
              <Link
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-semibold text-sm sm:text-base shadow-md shadow-primary/15 hover:shadow-lg hover:shadow-primary/20 transition-all w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                href="/registrarse"
              >
                <span>Empezar gratis</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>

            <motion.div whileHover={{ scale: 1.015 }} whileTap={{ scale: 0.985 }} className="w-full sm:w-auto">
              <a
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-surface-container-lowest text-on-surface hover:bg-surface-container-low border border-surface-container-high font-semibold text-sm sm:text-base shadow-2xs transition-colors w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                href="#simulador"
              >
                <Calculator className="w-4 h-4 text-primary" />
                <span>Simular préstamo</span>
              </a>
            </motion.div>
          </div>

          {/* Enlace directo a login + sellos minimalistas */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs sm:text-[13px] text-on-surface-variant">
            <Link
              href="/iniciar-sesion"
              className="inline-flex items-center gap-1.5 font-semibold text-primary hover:text-primary-container hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md px-1 py-0.5"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Ya tengo cuenta</span>
            </Link>
            <span className="hidden sm:inline text-outline-variant" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-on-surface">
              <Check className="w-3.5 h-3.5 text-primary stroke-[3]" /> Gratis sin tarjeta
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-on-surface">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" /> Cifrado AES-256
            </span>
          </div>
        </motion.div>

        {/* ─── ESCENARIO PANORÁMICO INTERACTIVO DEL PANEL ─── */}
        <motion.div
          className="mt-12 sm:mt-16 max-w-5xl mx-auto relative"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
        >
          {/* Halo sutil detrás de la ventana */}
          <div
            aria-hidden="true"
            className="absolute -inset-x-6 -top-4 h-40 rounded-full bg-primary/10 blur-3xl opacity-75 pointer-events-none"
          />

          <div className="relative rounded-2xl sm:rounded-3xl bg-surface-container-lowest border border-surface-container-high/90 shadow-2xl shadow-on-surface/[0.06] dark:shadow-black/35 overflow-hidden">
            {/* Barra superior de la app */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-surface-container-high/60 bg-surface-container-low/40">
              <div className="flex items-center justify-between sm:justify-start gap-3">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/75" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                </div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-surface-container-lowest border border-surface-container-high/60 font-mono text-[11px] text-outline">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  <span>finpal.app/inicio</span>
                </div>
              </div>

              {/* Pestañas interactivas */}
              <div
                role="tablist"
                aria-label="Vista previa del panel"
                className="relative grid grid-cols-3 sm:inline-flex rounded-xl bg-surface-container-low p-1 border border-surface-container-high/60 text-xs font-semibold"
              >
                {(Object.keys(tabLabels) as MockTabKey[]).map((tabKey) => {
                  const isActive = mockTab === tabKey;
                  return (
                    <button
                      key={tabKey}
                      type="button"
                      role="tab"
                      id={`hero-tab-${tabKey}`}
                      aria-selected={isActive}
                      aria-controls={`hero-tabpanel-${tabKey}`}
                      onClick={() => setMockTab(tabKey)}
                      className={`relative px-3 sm:px-4 py-1.5 rounded-lg transition-colors cursor-pointer z-10 text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        isActive
                          ? "text-primary font-bold"
                          : "text-on-surface-variant hover:text-on-surface"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="heroStageTabPill"
                          className="absolute inset-0 rounded-lg bg-surface-container-lowest shadow-xs -z-10"
                          transition={{ type: "spring", stiffness: 450, damping: 32 }}
                        />
                      )}
                      {tabLabels[tabKey]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Contenido del escenario */}
            <div className="p-4 sm:p-6 bg-surface-container-low/35 min-h-[300px] sm:min-h-[290px] flex flex-col justify-between">
              <AnimatePresence mode="wait">
                {mockTab === "resumen" && (
                  <motion.div
                    key="resumen"
                    role="tabpanel"
                    id="hero-tabpanel-resumen"
                    aria-labelledby="hero-tab-resumen"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="space-y-4"
                  >
                    {/* Fila de 3 KPIs */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div className="col-span-2 sm:col-span-1 rounded-2xl bg-surface-container-lowest border border-surface-container-high/60 p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                          Saldo disponible
                        </p>
                        <p className="mt-1.5 font-heading text-2xl font-extrabold text-on-surface tabular-nums">
                          $4,825.00
                        </p>
                        <span className="text-xs font-mono text-primary font-semibold">
                          +12.4% este mes
                        </span>
                      </div>

                      <div className="rounded-2xl bg-surface-container-lowest border border-primary/25 p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                          Capital por cobrar
                        </p>
                        <p className="mt-1.5 font-heading text-xl sm:text-2xl font-extrabold text-primary tabular-nums">
                          $1,950.00
                        </p>
                        <span className="text-xs text-on-surface-variant">
                          3 préstamos activos
                        </span>
                      </div>

                      <div className="rounded-2xl bg-surface-container-lowest border border-surface-container-high/60 p-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                          Interés del mes
                        </p>
                        <p className="mt-1.5 font-heading text-xl sm:text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                          +$93.00
                        </p>
                        <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                          94% puntualidad
                        </span>
                      </div>
                    </div>

                    {/* Fila inferior: Avance de préstamo + Cuentas */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                      <div className="md:col-span-7 rounded-2xl bg-surface-container-lowest border border-surface-container-high/60 p-4 flex flex-col justify-between gap-3">
                        <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                          <span className="font-semibold text-on-surface truncate">
                            Carlos Ramírez · Préstamo mensual
                          </span>
                          <span className="font-mono text-xs font-bold text-primary shrink-0">
                            75% recuperado
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-surface-container-high/80 overflow-hidden">
                          <motion.div
                            className="h-full rounded-full bg-primary"
                            initial={{ width: 0 }}
                            animate={{ width: "75%" }}
                            transition={{ duration: 0.75, ease: "easeOut" }}
                          />
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                          <span className="text-on-surface-variant flex items-center gap-1.5 min-w-0 truncate">
                            <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
                            <span className="truncate">Último abono #FP-842 · Recibo emitido</span>
                          </span>
                          <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums shrink-0">
                            +$200.00
                          </span>
                        </div>
                      </div>

                      <div className="md:col-span-5 rounded-2xl bg-surface-container-lowest border border-surface-container-high/60 p-4 space-y-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                          Liquidez por cuenta
                        </p>
                        <div className="space-y-1.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-2 text-on-surface font-medium truncate">
                              <Landmark className="w-3.5 h-3.5 text-primary shrink-0" />
                              Banco Principal
                            </span>
                            <span className="font-mono font-bold tabular-nums shrink-0">$2,840.00</span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-2 text-on-surface font-medium truncate">
                              <Wallet className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                              Billetera digital
                            </span>
                            <span className="font-mono font-bold tabular-nums shrink-0">$1,605.00</span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-2 text-on-surface font-medium truncate">
                              <Banknote className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                              Efectivo
                            </span>
                            <span className="font-mono font-bold tabular-nums shrink-0">$380.00</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {mockTab === "prestamos" && (
                  <motion.div
                    key="prestamos"
                    role="tabpanel"
                    id="hero-tabpanel-prestamos"
                    aria-labelledby="hero-tab-prestamos"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="space-y-2.5"
                  >
                    {borrowers.map((b) => (
                      <div
                        key={b.name}
                        className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-surface-container-lowest border border-surface-container-high/60 text-xs sm:text-sm"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <ContactAvatar
                            name={b.name}
                            size={36}
                            className="rounded-full shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-on-surface truncate">
                              {b.name}
                            </p>
                            <p className="text-xs text-on-surface-variant truncate">
                              {b.detail} · <span className="font-mono">{b.interest}</span>
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 shrink-0">
                          <div className="hidden sm:block text-right">
                            <p className="text-[11px] text-on-surface-variant">Próximo cobro</p>
                            <p className={`text-xs font-semibold ${b.late ? "text-error" : "text-on-surface"}`}>
                              {b.date}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-mono font-bold text-on-surface tabular-nums">
                              {b.capital}
                            </p>
                            <span
                              className={`inline-flex px-2.5 py-0.5 mt-0.5 rounded-full text-[11px] font-bold ${
                                b.late ? "badge-atrasado" : "badge-al-dia"
                              }`}
                            >
                              {b.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}

                {mockTab === "recibo" && (
                  <motion.div
                    key="recibo"
                    role="tabpanel"
                    id="hero-tabpanel-recibo"
                    aria-labelledby="hero-tab-recibo"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="max-w-lg mx-auto w-full p-4 sm:p-5 rounded-2xl bg-surface-container-lowest border border-dashed border-surface-container-high text-xs sm:text-sm space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-surface-container-low pb-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <FinPalLogo size={24} className="w-6 h-6 shrink-0" />
                        <span className="font-heading font-bold text-on-surface truncate">
                          Recibo Digital #FP-842
                        </span>
                      </div>
                      <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full badge-emerald font-bold shrink-0">
                        Cobrado
                      </span>
                    </div>
                    <div className="space-y-2 text-xs sm:text-sm">
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-on-surface-variant shrink-0">Deudor</span>
                        <span className="font-semibold text-on-surface text-right">
                          Carlos Ramírez
                        </span>
                      </div>
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-on-surface-variant shrink-0">Concepto</span>
                        <span className="font-semibold text-on-surface text-right">
                          Préstamo personal · Abono mensual
                        </span>
                      </div>
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-on-surface-variant shrink-0">Desglose</span>
                        <span className="font-mono text-xs text-on-surface-variant text-right tabular-nums">
                          $170.00 capital + $30.00 interés
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3 font-bold pt-2.5 border-t border-surface-container-low">
                        <span className="text-on-surface">Total cobrado</span>
                        <span className="text-primary font-heading text-base font-extrabold tabular-nums">
                          $200.00
                        </span>
                      </div>
                    </div>
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-variant border-t border-surface-container-low">
                      <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                        <Check className="w-3.5 h-3.5 shrink-0" /> Listo para compartir o imprimir en PDF
                      </span>
                      <span className="font-mono text-[11px]">Folio verificado</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Barra inferior sutil */}
              <div className="pt-3.5 mt-4 flex items-center justify-between gap-2 text-xs text-on-surface-variant border-t border-surface-container-high/50">
                <span className="truncate">
                  Espacio activo: <b className="text-on-surface">Principal</b>
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-primary shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  Sincronizado
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
