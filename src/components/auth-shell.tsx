"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, MotionConfig } from "motion/react";
import { ArrowLeft, Lock, ReceiptText, ShieldCheck, WalletCards } from "lucide-react";
import { FinPalLogo } from "@/components/finpal-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Snowfall } from "@/components/snowfall";

const pillars = [
  {
    icon: WalletCards,
    title: "Historial trazable",
    description: "Saldos, préstamos y abonos registrados con precisión.",
  },
  {
    icon: ReceiptText,
    title: "Recibos digitales",
    description: "Comprobantes con folio listos para compartir o imprimir.",
  },
  {
    icon: ShieldCheck,
    title: "Privacidad por diseño",
    description: "Cifrado AES-256-GCM en servidor y aislamiento por RLS.",
  },
];

export function AuthShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isRegister = pathname.startsWith("/registrarse");

  return (
    <MotionConfig reducedMotion="user">
      <Snowfall />
      <div className="min-h-dvh w-full bg-surface text-on-surface antialiased flex flex-col lg:grid lg:grid-cols-12 selection:bg-primary-fixed selection:text-on-primary-fixed">
        {/* ─── COLUMNA IZQUIERDA (Desktop Split-Screen Minimalista) ─── */}
        <aside className="hidden lg:flex lg:col-span-5 relative flex-col justify-between bg-surface-container-low/75 border-r border-surface-container-high/70 overflow-hidden">
          {/* Luz ambiental esmeralda muy sutil + cuadrícula ligera */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_85%_60%_at_15%_10%,rgba(0,105,72,0.13),transparent_70%)] dark:bg-[radial-gradient(ellipse_85%_60%_at_15%_10%,rgba(16,185,129,0.15),transparent_70%)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.045] [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] [background-size:44px_44px]"
          />

          {/* Cabecera alineada exactamente con la barra derecha (h-16) */}
          <div className="relative z-10 h-16 px-8 xl:px-10 flex items-center justify-between gap-3 shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl px-1 py-1"
            >
              <FinPalLogo size={30} className="w-7.5 h-7.5 group-hover:scale-105 transition-transform" />
              <span className="font-heading text-xl font-extrabold tracking-tight text-on-surface">
                Fin<span className="text-primary">Pal</span>
              </span>
            </Link>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-surface-container-lowest/90 border border-surface-container-high/80 text-on-surface-variant hover:text-on-surface hover:border-primary/40 text-xs font-semibold transition-all group"
            >
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
              <span>Inicio</span>
            </Link>
          </div>

          {/* Contenido editorial minimalista */}
          <div className="relative z-10 flex-1 flex flex-col justify-center px-8 xl:px-10 py-6">
            <div className="max-w-sm space-y-7">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-primary uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                  Control financiero personal
                </span>
                <h2 className="font-heading text-3xl xl:text-[2.1rem] font-extrabold tracking-[-0.025em] leading-[1.12] text-on-surface text-balance">
                  Claridad real en cada préstamo y cuenta.
                </h2>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  Centraliza tus cuentas, cobros y movimientos sin hojas de cálculo ni suscripciones.
                </p>
              </div>

              <ul className="space-y-4">
                {pillars.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.title} className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary border border-primary/15 flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-on-surface leading-snug">
                          {item.title}
                        </p>
                        <p className="text-xs text-on-surface-variant leading-relaxed mt-0.5">
                          {item.description}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Pie alineado exactamente con el footer derecho (h-12) */}
          <div className="relative z-10 h-12 px-8 xl:px-10 flex items-center justify-between border-t border-surface-container-high/50 text-xs text-on-surface-variant shrink-0">
            <span>FinPal · Software libre</span>
            <span className="font-mono text-[11px] text-primary font-semibold">
              Sin tarjetas · 100% privado
            </span>
          </div>
        </aside>

        {/* ─── COLUMNA DERECHA: Formulario centrado ─── */}
        <div className="flex-1 lg:col-span-7 flex flex-col justify-between relative bg-surface">
          {/* Destello sutil en móvil */}
          <div
            aria-hidden="true"
            className="lg:hidden absolute inset-x-0 top-0 h-48 pointer-events-none bg-[radial-gradient(ellipse_80%_70%_at_50%_-10%,rgba(0,105,72,0.10),transparent_70%)] dark:bg-[radial-gradient(ellipse_80%_70%_at_50%_-10%,rgba(16,185,129,0.12),transparent_70%)]"
          />

          {/* Barra superior alineada exactamente con la columna izquierda (h-16) */}
          <header className="w-full h-16 px-4 sm:px-8 flex items-center justify-between relative z-20 shrink-0">
            {/* Móvil: botón volver */}
            <div className="flex items-center lg:hidden">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-surface-container-low border border-surface-container-high/80 text-on-surface-variant hover:text-on-surface hover:bg-surface-container text-xs font-semibold transition-colors group"
              >
                <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                <span>Inicio</span>
              </Link>
            </div>

            {/* Desktop: selector rápido con píldora deslizante y prefetch */}
            <nav
              aria-label="Cambiar entre inicio de sesión y registro"
              className="hidden lg:inline-flex items-center h-9 gap-1 rounded-xl bg-surface-container-low p-1 border border-surface-container-high/60 text-xs font-semibold"
            >
              <Link
                href="/iniciar-sesion"
                prefetch={true}
                className={`relative h-7 px-3.5 rounded-lg inline-flex items-center justify-center transition-colors z-10 ${
                  !isRegister
                    ? "text-primary font-bold"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {!isRegister && (
                  <motion.span
                    layoutId="authModePill"
                    className="absolute inset-0 rounded-lg bg-surface-container-lowest shadow-2xs -z-10"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
                Iniciar sesión
              </Link>
              <Link
                href="/registrarse"
                prefetch={true}
                className={`relative h-7 px-3.5 rounded-lg inline-flex items-center justify-center transition-colors z-10 ${
                  isRegister
                    ? "text-primary font-bold"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {isRegister && (
                  <motion.span
                    layoutId="authModePill"
                    className="absolute inset-0 rounded-lg bg-surface-container-lowest shadow-2xs -z-10"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
                Crear cuenta
              </Link>
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <ThemeToggle className="w-9 h-9 flex items-center justify-center" />
              <Link
                href="/"
                className="lg:hidden flex items-center gap-2 group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg px-1 py-0.5"
              >
                <FinPalLogo size={26} className="w-6.5 h-6.5 group-hover:scale-105 transition-transform" />
                <span className="font-heading font-extrabold text-base tracking-tight text-on-surface">
                  Fin<span className="text-primary">Pal</span>
                </span>
              </Link>
            </div>
          </header>

          {/* Contenedor principal del formulario */}
          <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-8 py-4 relative z-10">
            <div className="w-full max-w-[410px] mx-auto">
              <div className="w-full bg-surface-container-lowest border border-surface-container-high/80 rounded-2xl sm:rounded-3xl shadow-lg shadow-on-surface/[0.04] dark:shadow-black/25 p-5 sm:p-7 overflow-hidden">
                <motion.div
                  key={pathname}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  {children}
                </motion.div>

                <div className="mt-5 pt-4 border-t border-surface-container-low text-center space-y-2">
                  <div className="flex items-center justify-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span className="text-[11px] font-medium text-outline">
                      Autenticación segura con Supabase Auth
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm text-on-surface-variant font-medium">
                    {isRegister ? (
                      <>
                        <span>¿Ya tienes una cuenta?</span>
                        <Link
                          href="/iniciar-sesion"
                          prefetch={true}
                          className="ml-1.5 inline-flex font-bold text-primary transition-colors hover:text-primary-container hover:underline"
                        >
                          Inicia sesión
                        </Link>
                      </>
                    ) : (
                      <>
                        <span>¿No tienes una cuenta aún?</span>
                        <Link
                          href="/registrarse"
                          prefetch={true}
                          className="ml-1.5 inline-flex font-bold text-primary transition-colors hover:text-primary-container hover:underline"
                        >
                          Regístrate gratis
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </main>

          {/* Pie alineado exactamente con el pie izquierdo (h-12) */}
          <footer className="w-full h-12 px-4 flex items-center justify-center border-t border-surface-container-high/50 shrink-0">
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-outline font-medium">
              <span className="lg:hidden inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                AES-256-GCM
              </span>
              <span className="lg:hidden" aria-hidden="true">·</span>
              <Link href="/terminos" className="hover:text-primary transition-colors py-0.5">
                Términos
              </Link>
              <span aria-hidden="true">·</span>
              <Link href="/privacidad" className="hover:text-primary transition-colors py-0.5">
                Privacidad
              </Link>
            </div>
          </footer>
        </div>
      </div>
    </MotionConfig>
  );
}
