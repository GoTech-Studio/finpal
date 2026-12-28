"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  Building2,
  HandCoins,
  LogOut,
  Plus,
  ReceiptText,
  WalletCards,
  X,
  Loader2,
  AlertCircle,
  Layers,
  Wallet,
  ShieldCheck,
} from "lucide-react";
import { FinPalLogo } from "@/components/finpal-logo";
import { crearEspacio } from "./actions";
import { signOut } from "@/app/(auth)/actions";
import { useEspacio, type TipoEspacio } from "@/lib/espacio-context";
import { useDashboard } from "@/lib/dashboard-context";
import { formatDateEs } from "@/lib/format-date";
import {
  clearSessionAccent,
  applyCustomAccent,
  setSessionAccent,
  getSessionAccent,
  ACCENT_PALETTES,
  type AccentColorKey,
} from "@/lib/theme-utils";
import { ThemeToggle } from "@/components/theme-toggle";
import { ConfirmDialog } from "@/components/confirm-dialog";

type EspacioRow = {
  id: string;
  nombre: string;
  codigo_moneda: string;
  created_at: string;
  zona_horaria?: string;
  tipo_espacio?: string;
  contactos: { count: number }[];
  prestamos: { count: number }[];
  cuentas_dinero?: { count: number }[];
  transacciones?: { count: number }[];
};

const TIPO_ESPACIO_META: Record<
  TipoEspacio,
  { label: string; shortLabel: string; desc: string; icon: typeof Wallet }
> = {
  personal: {
    label: "Finanzas personales",
    shortLabel: "Personal",
    desc: "Sueldo, gastos, cuentas, ahorro y presupuesto mensual.",
    icon: Wallet,
  },
  mixto: {
    label: "Finanzas + Préstamos",
    shortLabel: "Mixto",
    desc: "Finanzas personales completas junto con tu cartera de préstamos.",
    icon: Layers,
  },
  prestamos: {
    label: "Cartera de préstamos",
    shortLabel: "Préstamos",
    desc: "Enfocado en deudores, cuotas, cobros e intereses.",
    icon: HandCoins,
  },
};

const ICONS = [WalletCards, HandCoins, Building2, ReceiptText];

export default function EspaciosClient({
  espacios,
  userEmail,
  initialColorAcento = "verde",
}: {
  espacios: EspacioRow[];
  userEmail: string;
  initialColorAcento?: string;
}) {
  const router = useRouter();
  const { setEspacio } = useEspacio();
  const { preferencias } = useDashboard();

  // Color de acento efectivo: de perfiles (servidor), de sesión o de preferencias
  const effectiveAccent =
    (initialColorAcento && initialColorAcento !== "verde" ? initialColorAcento : null) ||
    getSessionAccent() ||
    preferencias?.colorAcento ||
    "verde";

  useEffect(() => {
    if (effectiveAccent) {
      setSessionAccent(effectiveAccent);
      applyCustomAccent(effectiveAccent);
    }
    const observer = new MutationObserver(() => {
      applyCustomAccent(effectiveAccent);
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    return () => observer.disconnect();
  }, [effectiveAccent]);

  const [showModal, setShowModal] = useState(false);
  const [isFormDirty, setIsFormDirty] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isPending, startTransition] = useTransition();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [modalShake, setModalShake] = useState(false);
  const [showProtectedNotice, setShowProtectedNotice] = useState(false);
  const pointerDownOnBackdrop = useRef(false);

  const handleSafeCloseModal = () => {
    if (isFormDirty) {
      setShowDiscardConfirm(true);
      return;
    }
    setShowModal(false);
    setIsFormDirty(false);
  };

  useEffect(() => {
    if (!showModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleSafeCloseModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showModal, isFormDirty]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerDownOnBackdrop.current = e.target === e.currentTarget;
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!pointerDownOnBackdrop.current || e.target !== e.currentTarget) {
      return;
    }
    pointerDownOnBackdrop.current = false;

    // Si el usuario está escribiendo o modificó el formulario:
    // NO disparar el diálogo de confirmación y NO cerrar el modal.
    if (isFormDirty) {
      setModalShake(true);
      setShowProtectedNotice(true);
      setTimeout(() => setModalShake(false), 350);
      setTimeout(() => setShowProtectedNotice(false), 2200);
      return;
    }

    setShowModal(false);
    setIsFormDirty(false);
  };

  const avatarLetters = userEmail ? userEmail.slice(0, 2).toUpperCase() : "FP";
  const [enteringEspacioId, setEnteringEspacioId] = useState<string | null>(null);
  const [selectedTipoEspacio, setSelectedTipoEspacio] = useState<TipoEspacio>("personal");

  function handleSelectEspacio(
    id: string,
    nombre: string,
    zona?: string,
    moneda?: string,
    tipo?: string,
  ) {
    if (enteringEspacioId) return;
    setEnteringEspacioId(id);
    const validTipo: TipoEspacio =
      tipo === "personal" || tipo === "prestamos" || tipo === "mixto" ? tipo : "mixto";
    setEspacio(id, nombre, zona, moneda, validTipo);
    router.push("/inicio");
  }



  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setFieldErrors({});
    startTransition(async () => {
      const result = await crearEspacio(fd);
      if (result?.error) {
        setFieldErrors(result.error as Record<string, string[]>);
      } else {
        setIsFormDirty(false);
        setShowModal(false);
        router.refresh();
      }
    });
  }

  const gridLayoutClass =
    espacios.length === 0
      ? "max-w-sm grid-cols-1"
      : espacios.length === 1
      ? "max-w-2xl grid-cols-1 sm:grid-cols-2"
      : "max-w-5xl grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <div className="min-h-dvh w-full flex flex-col justify-between overflow-x-hidden select-none relative bg-surface text-on-surface antialiased selection:bg-primary-fixed selection:text-on-primary-fixed">
      {/* Luz ambiental radial sutil + textura arquitectónica ligera (igual a Landing y Auth) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none -z-10 bg-[radial-gradient(ellipse_75%_50%_at_50%_-8%,rgba(0,105,72,0.10),transparent_70%)] dark:bg-[radial-gradient(ellipse_75%_50%_at_50%_-8%,rgba(16,185,129,0.13),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none -z-10 opacity-[0.028] dark:opacity-[0.04] [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] [background-size:52px_52px]"
      />

      {/* ─── Cabecera superior unificada (h-16, controles h-9) ─── */}
      <header className="w-full h-16 shrink-0 border-b border-surface-container-high/60 bg-surface-container-lowest/85 backdrop-blur-xl sticky top-0 z-30">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-3">
          <Link
            href="/espacios"
            className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl px-1 py-1 min-w-0"
          >
            <FinPalLogo
              size={32}
              className="w-8 h-8 group-hover:scale-105 transition-transform shrink-0"
              colorAcento={effectiveAccent}
              priority
            />
            <span className="font-heading text-xl font-extrabold tracking-tight text-on-surface truncate">
              Fin<span className="text-primary">Pal</span>
            </span>
          </Link>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle className="w-9 h-9 flex items-center justify-center bg-surface-container-low/70 border border-surface-container-high/60" />

            <span className="h-4 w-px bg-surface-container-high/80 shrink-0" aria-hidden="true" />

            <div className="h-9 flex items-center gap-2 pl-1.5 pr-2 sm:pr-3 rounded-xl bg-surface-container-low/70 border border-surface-container-high/60 shrink-0">
              <div className="w-6 h-6 rounded-lg bg-primary text-on-primary flex items-center justify-center text-[10px] font-bold tracking-wider shrink-0">
                {avatarLetters}
              </div>
              <span className="text-xs font-semibold text-on-surface hidden sm:inline-block max-w-[160px] lg:max-w-[220px] truncate">
                {userEmail}
              </span>
            </div>

            <form
              action={signOut}
              onSubmit={() => {
                setIsLoggingOut(true);
                clearSessionAccent();
              }}
            >
              <button
                type="submit"
                disabled={isLoggingOut}
                className="w-9 h-9 rounded-xl bg-surface-container-low/70 border border-surface-container-high/60 text-on-surface-variant hover:text-error hover:bg-error-container/40 hover:border-error/30 transition-colors flex items-center justify-center cursor-pointer shrink-0 disabled:opacity-75 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                title={isLoggingOut ? "Cerrando sesión..." : "Cerrar sesión"}
                aria-label={isLoggingOut ? "Cerrando sesión..." : "Cerrar sesión"}
              >
                {isLoggingOut ? (
                  <Loader2 className="w-4 h-4 animate-spin text-error" />
                ) : (
                  <LogOut className="w-4 h-4" />
                )}
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* ─── Contenido principal ─── */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 flex flex-col items-center justify-center">
        {/* Encabezado editorial centrado */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="text-center max-w-xl mx-auto mb-8 sm:mb-10"
        >
          <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-primary uppercase tracking-wider mb-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            Espacios de trabajo
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold text-on-surface tracking-[-0.025em] leading-tight text-balance">
            Selecciona tu espacio
          </h1>
          <p className="text-sm sm:text-base text-on-surface-variant mt-2 leading-relaxed max-w-md mx-auto">
            Cada espacio mantiene tus cuentas, movimientos y préstamos completamente aislados.
          </p>
        </motion.div>

        {/* Barra de progreso de carga al ingresar a un espacio */}
        {enteringEspacioId && (
          <div className="fixed top-0 left-0 right-0 h-[3px] z-50 overflow-hidden bg-primary/20">
            <div className="h-full bg-primary animate-pulse w-full shadow-[0_0_10px_var(--color-primary)]" />
          </div>
        )}

        {/* Grilla responsiva de espacios */}
        <div className={`w-full grid gap-4 sm:gap-5 ${gridLayoutClass}`}>
          {espacios.map((espacio, i) => {
            const tipoKey: TipoEspacio =
              espacio.tipo_espacio === "personal" ||
              espacio.tipo_espacio === "prestamos" ||
              espacio.tipo_espacio === "mixto"
                ? espacio.tipo_espacio
                : "mixto";
            const tipoMeta = TIPO_ESPACIO_META[tipoKey];
            const IconComponent = tipoKey === "personal" ? Wallet : tipoKey === "prestamos" ? HandCoins : ICONS[i % ICONS.length];
            const prestamosCount = espacio.prestamos?.[0]?.count ?? 0;
            const cuentasCount = espacio.cuentas_dinero?.[0]?.count ?? 0;
            const movimientosCount = espacio.transacciones?.[0]?.count ?? 0;
            const isEntering = enteringEspacioId === espacio.id;

            return (
              <motion.button
                key={espacio.id}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: Math.min(i * 0.04, 0.2) }}
                onClick={() =>
                  handleSelectEspacio(
                    espacio.id,
                    espacio.nombre,
                    espacio.zona_horaria,
                    espacio.codigo_moneda,
                    tipoKey,
                  )
                }
                className={`group bg-surface-container-lowest rounded-2xl sm:rounded-3xl border border-surface-container-high/80 hover:border-primary/50 shadow-xs hover:shadow-lg hover:shadow-primary/[0.06] transition-all duration-200 p-5 sm:p-6 flex flex-col justify-between cursor-pointer text-left relative overflow-hidden min-h-[184px] active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isEntering ? "ring-2 ring-primary ring-offset-2 scale-[0.99] opacity-90 shadow-md" : ""
                }`}
              >
                {/* Superior: Ícono + Enfoque/Moneda */}
                <div className="w-full">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200 bg-primary/10 border border-primary/15 text-primary group-hover:bg-primary group-hover:text-on-primary">
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-[11px] font-semibold px-2.5 py-1 rounded-full bg-surface-container-low text-on-surface-variant border border-surface-container-high/60">
                      {tipoMeta.shortLabel} · {espacio.codigo_moneda}
                    </span>
                  </div>

                  <h2 className="font-heading text-lg font-bold text-on-surface group-hover:text-primary transition-colors tracking-tight line-clamp-1 mt-4">
                    {espacio.nombre}
                  </h2>

                  {/* Resumen compacto tabular */}
                  <p className="font-mono text-xs text-on-surface-variant mt-1.5 truncate tabular-nums">
                    {cuentasCount} cuenta{cuentasCount !== 1 ? "s" : ""} · {movimientosCount} mov.
                    {(tipoKey !== "personal" || prestamosCount > 0) &&
                      ` · ${prestamosCount} préstamo${prestamosCount !== 1 ? "s" : ""}`}
                  </p>
                </div>

                {/* Pie de tarjeta y acción */}
                <div className="w-full pt-3.5 mt-5 border-t border-surface-container-low flex items-center justify-between text-xs">
                  <span className="font-mono text-[11px] text-outline truncate max-w-[165px]">
                    {espacio.created_at ? `Desde ${formatDateEs(espacio.created_at)}` : "Espacio activo"}
                  </span>
                  <div className="flex items-center gap-1 font-semibold text-primary group-hover:translate-x-0.5 transition-transform shrink-0">
                    {isEntering ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                        <span>Ingresando...</span>
                      </>
                    ) : (
                      <>
                        <span>Acceder</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </div>
                </div>
              </motion.button>
            );
          })}

          {/* "+ Crear nuevo espacio" Card */}
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, delay: Math.min(espacios.length * 0.04, 0.25) }}
            onClick={() => setShowModal(true)}
            className="group bg-surface-container-lowest/50 hover:bg-primary/[0.04] rounded-2xl sm:rounded-3xl border-2 border-dashed border-surface-container-high/90 hover:border-primary/50 transition-all duration-200 p-5 sm:p-6 flex flex-col items-center justify-center text-center cursor-pointer min-h-[184px] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <div className="w-10 h-10 rounded-xl bg-surface-container text-on-surface-variant group-hover:bg-primary group-hover:text-on-primary flex items-center justify-center transition-all duration-200 mb-3">
              <Plus className="w-5 h-5" />
            </div>
            <h3 className="font-heading text-base font-bold text-on-surface group-hover:text-primary transition-colors">
              Crear nuevo espacio
            </h3>
            <p className="text-xs text-on-surface-variant mt-1 max-w-[230px] leading-relaxed">
              Separa tus finanzas personales, un negocio o una cartera de préstamos.
            </p>
          </motion.button>
        </div>
      </main>

      {/* ─── Modal Crear Espacio ───────────────────────────────────────── */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 select-none"
            onPointerDown={handlePointerDown}
            onClick={handleBackdropClick}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className={`bg-surface-container-lowest rounded-2xl sm:rounded-3xl border border-surface-container-high/80 shadow-2xl w-full max-w-md max-h-[90dvh] overflow-y-auto p-6 relative text-on-surface select-text ${
                modalShake ? "animate-modal-shake" : ""
              }`}
              onClick={(e) => e.stopPropagation()}
            >
            {/* Aviso flotante sutil al hacer clic fuera mientras se edita */}
            <AnimatePresence>
              {showProtectedNotice && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.95 }}
                  transition={{ duration: 0.16 }}
                  className="absolute top-3 left-1/2 -translate-x-1/2 z-20 bg-surface-container-highest/95 backdrop-blur-md text-primary text-[11px] font-semibold px-3 py-1 rounded-full shadow-lg border border-primary/30 flex items-center gap-1.5 pointer-events-none whitespace-nowrap"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 text-primary" />
                  <span>Formulario en edición · Usa ✕ o Cancelar</span>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="button"
              onClick={handleSafeCloseModal}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container rounded-lg transition-colors cursor-pointer"
              aria-label="Cerrar modal"
            >
              <X className="w-4 h-4" />
            </button>

            <h2 className="font-heading text-xl font-extrabold text-on-surface tracking-tight mb-1">
              Nuevo espacio
            </h2>
            <p className="text-xs sm:text-sm text-on-surface-variant mb-5 leading-relaxed">
              Elige el enfoque del espacio. Podrás cambiarlo más adelante en Configuración.
            </p>

            <form
              onSubmit={handleCreate}
              onChange={() => setIsFormDirty(true)}
              onInput={() => setIsFormDirty(true)}
              className="space-y-4"
            >
              <input type="hidden" name="tipoEspacio" value={selectedTipoEspacio} />

              <div>
                <label className="block text-xs font-semibold text-on-surface mb-2">
                  Enfoque del espacio *
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {(["personal", "mixto", "prestamos"] as TipoEspacio[]).map((tipoKey) => {
                    const meta = TIPO_ESPACIO_META[tipoKey];
                    const Icon = meta.icon;
                    const active = selectedTipoEspacio === tipoKey;
                    return (
                      <button
                        key={tipoKey}
                        type="button"
                        onClick={() => {
                          setSelectedTipoEspacio(tipoKey);
                          setIsFormDirty(true);
                        }}
                        className={`flex items-start gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          active
                            ? "bg-primary/10 border-primary text-on-surface shadow-2xs"
                            : "bg-surface-container-low/60 border-surface-container-high/70 text-on-surface-variant hover:border-primary/40"
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                            active ? "bg-primary text-on-primary" : "bg-surface-container text-on-surface-variant"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-on-surface">{meta.label}</div>
                          <div className="text-[11px] text-on-surface-variant leading-snug mt-0.5">{meta.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1.5">
                  Nombre del espacio *
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder={
                    selectedTipoEspacio === "personal"
                      ? "Ej. Mis finanzas, Hogar, Sueldo..."
                      : selectedTipoEspacio === "prestamos"
                      ? "Ej. Cartera personal, Préstamos..."
                      : "Ej. Negocio, Finanzas completas..."
                  }
                  className="w-full h-11 px-3.5 rounded-xl bg-surface-container-lowest border border-surface-container-high/90 text-base sm:text-sm text-on-surface placeholder:text-outline/75 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-error">{fieldErrors.name[0]}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1.5">
                    Moneda
                  </label>
                  <select
                    name="currencyCode"
                    defaultValue="BOB"
                    className="w-full h-11 pl-3.5 pr-10 rounded-xl bg-surface-container-lowest border border-surface-container-high/90 text-base sm:text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                  >
                    <option className="bg-surface text-on-surface" value="BOB">BOB — Boliviano</option>
                    <option className="bg-surface text-on-surface" value="USD">USD — Dólar</option>
                    <option className="bg-surface text-on-surface" value="PEN">PEN — Sol</option>
                    <option className="bg-surface text-on-surface" value="COP">COP — Peso COP</option>
                    <option className="bg-surface text-on-surface" value="MXN">MXN — Peso MXN</option>
                    <option className="bg-surface text-on-surface" value="ARS">ARS — Peso ARS</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1.5">
                    Zona horaria
                  </label>
                  <select
                    name="timezone"
                    defaultValue="America/La_Paz"
                    className="w-full h-11 pl-3.5 pr-10 rounded-xl bg-surface-container-lowest border border-surface-container-high/90 text-base sm:text-sm text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                  >
                    <option className="bg-surface text-on-surface" value="America/La_Paz">La Paz (BOT)</option>
                    <option className="bg-surface text-on-surface" value="America/Lima">Lima (PET)</option>
                    <option className="bg-surface text-on-surface" value="America/Bogota">Bogotá (COT)</option>
                    <option className="bg-surface text-on-surface" value="America/Mexico_City">México (CST)</option>
                    <option className="bg-surface text-on-surface" value="America/Buenos_Aires">Buenos Aires (ART)</option>
                    <option className="bg-surface text-on-surface" value="America/New_York">Nueva York (ET)</option>
                  </select>
                </div>
              </div>

              {fieldErrors._global && (
                <p className="text-xs text-error">{fieldErrors._global[0]}</p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleSafeCloseModal}
                  className="inline-flex items-center justify-center h-9 px-4 rounded-xl text-xs font-semibold text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer whitespace-nowrap"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="h-9 px-4 rounded-xl text-xs font-semibold bg-primary text-on-primary hover:bg-primary-container transition-colors shadow-xs inline-flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />}
                  <span>Crear espacio</span>
                </button>
              </div>
            </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Diálogo nativo del sistema para confirmar descarte */}
      <ConfirmDialog
        isOpen={showDiscardConfirm}
        title="¿Descartar nuevo espacio?"
        description="Tienes información ingresada en el formulario. Si sales ahora, los datos no se guardarán."
        confirmText="Descartar espacio"
        cancelText="Continuar editando"
        variant="danger"
        onConfirm={() => {
          setShowDiscardConfirm(false);
          setIsFormDirty(false);
          setShowModal(false);
        }}
        onCancel={() => setShowDiscardConfirm(false)}
      />

      {/* ─── Pie de página unificado (h-12) ─── */}
      <footer className="w-full h-12 shrink-0 px-4 sm:px-6 lg:px-10 border-t border-surface-container-high/50 bg-surface-container-lowest/80 flex items-center">
        <div className="max-w-6xl mx-auto w-full flex items-center justify-between text-xs text-outline">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-primary shrink-0" />
            <span>Espacios aislados con RLS y cifrado AES-256-GCM</span>
          </div>
          <span className="hidden sm:inline font-mono text-[11px]">FinPal</span>
        </div>
      </footer>
      {/* Overlay de Cierre de Sesión Seguro */}
      <AnimatePresence>
        {isLoggingOut && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-100 flex flex-col items-center justify-center bg-background/80 backdrop-blur-xs select-none p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col items-center gap-3.5 p-6 rounded-2xl bg-surface-container-lowest border border-surface-container-high/80 shadow-2xl text-center max-w-xs w-full"
            >
              <div className="w-12 h-12 rounded-2xl bg-error/10 border border-error/20 flex items-center justify-center text-error shadow-2xs">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-on-surface font-heading">Cerrando sesión...</h3>
                <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                  Saliendo de tu cuenta y asegurando tus datos de forma protegida.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
