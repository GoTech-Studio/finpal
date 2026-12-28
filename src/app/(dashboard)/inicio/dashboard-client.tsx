"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { useState, useEffect, useMemo, useCallback, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  BadgeCheck,
  HandCoins,
  Loader2,
  Percent,
  Plus,
  ReceiptText,
  WalletCards,
  AlertCircle,
  Calendar,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Scale,
  ArrowLeftRight,
  Palette,
  Check,
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Pencil,
  FileText,
  Copy,
  Search,
  Sliders,
  History,
  Sparkles,
  ChevronUp,
  Globe,
  Clock,
  LayoutGrid,
  List,
  Trash2,
  Archive,
  RotateCcw,
  UsersRound,
  Landmark,
  QrCode,
  PiggyBank,
  CreditCard,
  Wallet,
  BarChart3,
  TrendingUp,
  GripVertical,
} from "lucide-react";
import {
  useDashboard,
  money,
  loanBalance,
  monthlyInterest,
  rel,
  type Contacto,
  type Cuenta,
  type Prestamo,
  type Pago,
  type Movimiento,
} from "@/lib/dashboard-context";
import { fixSpanishEncoding } from "@/lib/clean-text";
import { ContactAvatar } from "@/components/contact-avatar";
import { BudgetRuleWidget } from "@/components/budget-rule-widget";
import { RecurrentesSection } from "@/components/recurrentes-section";
import { useEspacio, type TipoEspacio } from "@/lib/espacio-context";
import { actualizarEstadoPrestamo, anularPrestamo } from "@/app/(dashboard)/prestamos/actions";
import { formatDateEs, formatMonthYear, getLocalDateString } from "@/lib/format-date";
import { ReportesBiDashboard } from "@/features/reportes/reportes-bi-dashboard";
import { SlideToConfirm, DashboardRouteSkeleton } from "@/components/dashboard-shell";
import {
  actualizarCuenta,
  getAuditoriaEntidad,
  eliminarODesactivarCuenta,
  reactivarCuenta,
  getCuentasArchivadasConSaldo,
} from "@/app/(dashboard)/cuentas/actions";
import {
  actualizarZonaHorariaEspacio,
  actualizarMonedaEspacio,
  actualizarNombreEspacio,
  actualizarTipoEspacio,
} from "@/app/(dashboard)/espacios/actions";
import { eliminarMiCuentaDefinitivamente } from "@/app/(dashboard)/configuracion/actions";
import { ConfirmDialog } from "@/components/confirm-dialog";
import {
  ModalReciboCobro,
  ModalKardexPrestamo,
  ModalFichaContacto,
} from "@/components/finpal-modals";
import { getContactosArchivados, reactivarContacto } from "@/app/(dashboard)/contactos/actions";
import { anularPago } from "@/app/(dashboard)/pagos/actions";
import { eliminarMovimiento } from "@/app/(dashboard)/movimientos/actions";
import { ModalAuditoriaEliminaciones } from "@/components/modal-auditoria-eliminaciones";


export type PageName =
  | "inicio"
  | "contactos"
  | "prestamos"
  | "pagos"
  | "cuentas"
  | "movimientos"
  | "reportes"
  | "configuracion";

// ─── Componente Conmutador de Vistas Principales ─────────────────────────────

export default function DashboardClient({
  page = "inicio",
}: {
  page?: PageName;
  userEmail?: string;
}) {
  const {
    cuentas,
    prestamos,
    contactos,
    movimientos,
    pagos,
    totals,
    loading,
    error,
    openModal,
    loadData,
    preferencias,
    guardarPreferencias,
    setSuccessNotice,
  } = useDashboard();
  const {
    espacioId,
    espacioNombre,
    setEspacio,
    zonaHoraria,
    setZonaHoraria,
    codigoMoneda,
    setCodigoMoneda,
  } = useEspacio();
  const [notaModal, setNotaModal] = useState<{ titulo: string; subtitulo?: string; texto: string } | null>(null);
  const [reciboPago, setReciboPago] = useState<Pago | null>(null);
  const [kardexPrestamoId, setKardexPrestamoId] = useState<string | null>(null);
  const [fichaContacto, setFichaContacto] = useState<{ contacto: Contacto; tab: "ficha" | "editar" } | null>(null);

  const activeKardexPrestamo = useMemo(
    () => (kardexPrestamoId ? prestamos.find((p) => p.id === kardexPrestamoId) ?? null : null),
    [kardexPrestamoId, prestamos]
  );

  const handleVerNota = (titulo: string, subtitulo?: string, texto?: string | null) => {
    if (texto && texto.trim()) {
      setNotaModal({ titulo, subtitulo, texto: texto.trim() });
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto w-full flex flex-col gap-6">
        <DashboardRouteSkeleton path={`/${page}`} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl bg-error-container text-on-error-container border border-error/20">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <p className="text-sm font-medium">{error}</p>
      </div>
    );
  }

  return (
    <>
      <motion.div
        key={page}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-7xl mx-auto w-full flex flex-col gap-6"
      >
        {page === "inicio" && (
          <DashboardView
            cuentas={cuentas}
            prestamos={prestamos}
            movimientos={movimientos}
            totals={totals}
            openModal={(m, preset) => openModal(m, preset)}
            onOpenKardex={(id) => setKardexPrestamoId(id)}
            onVerNota={handleVerNota}
            setSuccessNotice={setSuccessNotice}
          />
        )}
        {page === "contactos" && (
          <ContactosView
            contactos={contactos}
            prestamos={prestamos}
            openModal={() => openModal("contact")}
            openLoanForContact={(contactId) => openModal("loan", { contactId })}
            onOpenFicha={(contacto, tab) => setFichaContacto({ contacto, tab })}
            espacioId={espacioId ?? ""}
            loadData={loadData}
            setSuccessNotice={setSuccessNotice}
            onVerNota={handleVerNota}
          />
        )}
        {page === "prestamos" && (
          <PrestamosView
            prestamos={prestamos}
            pagos={pagos}
            espacioId={espacioId ?? ""}
            loadData={loadData}
            setSuccessNotice={setSuccessNotice}
            openModal={() => openModal("loan")}
            onCobrarPrestamo={(loanId) => openModal("payment", { loanId })}
            onOpenKardex={(loanId) => setKardexPrestamoId(loanId)}
            onVerNota={handleVerNota}
            onStatusChange={async (prestamoId, estado) => {
              if (!espacioId) return;
              const result = await actualizarEstadoPrestamo(prestamoId, espacioId, estado);
              if (result.error) {
                setSuccessNotice(result.error);
                return;
              }
              await loadData();
            }}
          />
        )}
        {page === "pagos" && (
          <PagosView
            pagos={pagos}
            openModal={() => openModal("payment")}
            onVerRecibo={(pago) => setReciboPago(pago)}
            espacioId={espacioId ?? ""}
            loadData={loadData}
            setSuccessNotice={setSuccessNotice}
            onVerNota={handleVerNota}
          />
        )}
        {page === "cuentas" && (
          <CuentasView
            cuentas={cuentas}
            espacioId={espacioId ?? ""}
            openModal={() => openModal("account")}
            loadData={loadData}
            setSuccessNotice={setSuccessNotice}
          />
        )}
        {page === "movimientos" && (
          <MovimientosView
            movimientos={movimientos}
            openModal={() => openModal("movement")}
            espacioId={espacioId ?? ""}
            loadData={loadData}
            setSuccessNotice={setSuccessNotice}
            onVerNota={handleVerNota}
          />
        )}
        {page === "reportes" && (
          <ReportesBiDashboard
            totals={totals}
            prestamos={prestamos}
            pagos={pagos}
            cuentas={cuentas}
            movimientos={movimientos}
            contactos={contactos}
            preferencias={preferencias}
          />
        )}
        {page === "configuracion" && (
          <ConfiguracionView
            key={`${preferencias.colorAcento}-${preferencias.tasaInteresPredeterminada}-${zonaHoraria}-${codigoMoneda}`}
            preferencias={preferencias}
            guardarPreferencias={guardarPreferencias}
            espacioId={espacioId ?? ""}
            espacioNombre={espacioNombre}
            setEspacioNombre={(nuevoNombre) => {
              if (espacioId) setEspacio(espacioId, nuevoNombre, zonaHoraria, codigoMoneda);
            }}
            zonaHoraria={zonaHoraria}
            setZonaHoraria={setZonaHoraria}
            codigoMoneda={codigoMoneda}
            setCodigoMoneda={setCodigoMoneda}
            setSuccessNotice={setSuccessNotice}
          />
        )}
      </motion.div>

      <AnimatePresence>
        {notaModal && (
          <ModalDetalleNota
            titulo={notaModal.titulo}
            subtitulo={notaModal.subtitulo}
            texto={notaModal.texto}
            onClose={() => setNotaModal(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {reciboPago && (
          <ModalReciboCobro
            pago={reciboPago}
            prestamo={
              prestamos.find((pr) => pr.id === reciboPago.prestamo_id) ??
              prestamos.find((pr) => pr.nombre === rel(reciboPago.prestamos)?.nombre) ??
              null
            }
            espacioNombre={espacioNombre}
            onClose={() => setReciboPago(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeKardexPrestamo && (
          <ModalKardexPrestamo
            prestamo={activeKardexPrestamo}
            pagos={pagos}
            cuentas={cuentas}
            espacioId={espacioId ?? ""}
            onClose={() => setKardexPrestamoId(null)}
            onCobrar={(loanId, fechaEsperada) => {
              setKardexPrestamoId(null);
              openModal("payment", { loanId, fechaEsperada });
            }}
            onVerRecibo={(pago) => setReciboPago(pago)}
            onSuccess={async (msg) => {
              setSuccessNotice(msg);
              await loadData();
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {fichaContacto && (
          <ModalFichaContacto
            contacto={contactos.find((c) => c.id === fichaContacto.contacto.id) ?? fichaContacto.contacto}
            prestamos={prestamos}
            pagos={pagos}
            espacioId={espacioId ?? ""}
            initialTab={fichaContacto.tab}
            onClose={() => setFichaContacto(null)}
            onNuevoPrestamo={(contactId) => {
              setFichaContacto(null);
              openModal("loan", { contactId });
            }}
            onCobrarPrestamo={(loanId) => {
              setFichaContacto(null);
              openModal("payment", { loanId });
            }}
            onAbrirPrestamo={(loan) => {
              setFichaContacto(null);
              setKardexPrestamoId(loan.id);
            }}
            onSuccess={async (msg) => {
              setSuccessNotice(msg);
              await loadData();
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
}


// ─── Configuración de Globos/Badges para Tipos de Movimiento ─────────────────

interface TipoMovimientoBadge {
  label: string;
  badgeClass: string;
  Icon: React.ComponentType<{ className?: string }>;
}

function getTipoMovimientoBadge(tipo: string, ajusteSentido?: string | null): TipoMovimientoBadge {
  switch (tipo) {
    case "ingreso":
      return {
        label: "Ingreso",
        badgeClass: "badge-ingreso",
        Icon: ArrowDownLeft,
      };
    case "gasto":
      return {
        label: "Gasto",
        badgeClass: "badge-gasto",
        Icon: ArrowUpRight,
      };
    case "entrega_prestamo":
      return {
        label: "Préstamo entregado",
        badgeClass: "badge-entrega",
        Icon: HandCoins,
      };
    case "pago_prestamo":
      return {
        label: "Cobro de préstamo",
        badgeClass: "badge-cobro",
        Icon: CheckCircle2,
      };
    case "transferencia_entrada":
      return {
        label: "Transferencia ↓",
        badgeClass: "badge-entrada",
        Icon: ArrowDownLeft,
      };
    case "transferencia_salida":
      return {
        label: "Transferencia ↑",
        badgeClass: "badge-salida",
        Icon: ArrowUpRight,
      };
    case "ajuste":
      return {
        label: ajusteSentido ? `Ajuste (${ajusteSentido})` : "Ajuste",
        badgeClass: "badge-ajuste",
        Icon: Scale,
      };
    default:
      return {
        label: tipo.charAt(0).toUpperCase() + tipo.slice(1).replace("_", " "),
        badgeClass: "badge-neutral",
        Icon: ArrowLeftRight,
      };
  }
}

// ─── Modal para Detalle de Notas Flotante ──────────────────────────────────

export function ModalDetalleNota({
  titulo,
  subtitulo,
  texto,
  onClose,
}: {
  titulo: string;
  subtitulo?: string;
  texto: string;
  onClose: () => void;
}) {
  const [copiado, setCopiado] = useState(false);

  const handleCopiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {}
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 10 }}
        transition={{ type: "spring", stiffness: 380, damping: 28 }}
        className="bg-surface-container-lowest border border-surface-container-high/80 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-surface-container-low">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-heading text-lg font-bold text-on-surface truncate">{titulo}</h2>
              {subtitulo && (
                <p className="text-xs text-on-surface-variant truncate">{subtitulo}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto pr-1 flex-1 max-h-[50vh]">
          <div className="p-4 rounded-xl bg-surface-container-low/60 border border-surface-container-high/50 text-sm text-on-surface whitespace-pre-wrap break-words leading-relaxed font-sans select-text">
            {texto}
          </div>
        </div>

        <div className="pt-2 border-t border-surface-container-low flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCopiar}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl border border-surface-container-high bg-surface-container-lowest hover:bg-surface-container text-xs font-semibold text-on-surface transition-colors cursor-pointer whitespace-nowrap"
          >
            {copiado ? (
              <>
                <Check className="w-4 h-4 text-emerald-500" />
                <span className="text-emerald-500 font-semibold">¡Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-on-surface-variant" />
                <span>Copiar nota</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center h-9 px-4 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            Cerrar
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Modal de Personalización del Dashboard ──────────────────────────────────

type WidgetKey = "kpis" | "prestamos" | "movimientos" | "cuentas" | "regla_presupuesto";

interface WidgetItem {
  id: WidgetKey;
  label: string;
  description: string;
  visible: boolean;
}

const ACCOUNT_WIDGET_COLORS = [
  "#006948",
  "#0284c7",
  "#7c3aed",
  "#f59e0b",
  "#0d9488",
  "#e11d48",
];

const WIDGET_VISUALS: Record<WidgetKey, { icon: typeof BarChart3; colorClass: string }> = {
  kpis: { icon: BarChart3, colorClass: "kpi-icon-emerald" },
  regla_presupuesto: { icon: Scale, colorClass: "kpi-icon-teal" },
  prestamos: { icon: HandCoins, colorClass: "kpi-icon-amber" },
  movimientos: { icon: ArrowLeftRight, colorClass: "kpi-icon-blue" },
  cuentas: { icon: WalletCards, colorClass: "kpi-icon-violet" },
};

function getDefaultWidgets(tipoEspacio: TipoEspacio = "mixto"): WidgetItem[] {
  const kpiDescription =
    tipoEspacio === "personal"
      ? "Total en cuentas, ingresos, gastos y balance del mes"
      : tipoEspacio === "prestamos"
      ? "Liquidez, por cobrar, ya cobrado e interés cobrado"
      : "Liquidez, ingresos, gastos del mes y saldo por cobrar";

  return [
    { id: "kpis", label: "Métricas generales (KPIs)", description: kpiDescription, visible: true },
    {
      id: "regla_presupuesto",
      label: "Regla de presupuesto",
      description: "Distribución automática 50/30/20 o 60/20/20 de tus ingresos",
      visible: true,
    },
    {
      id: "prestamos",
      label: "Préstamos activos",
      description: "Estado de abonos, cobro rápido y próximos vencimientos",
      visible: true,
    },
    {
      id: "movimientos",
      label: "Movimientos recientes",
      description: "Últimos ingresos, gastos y transferencias registradas",
      visible: true,
    },
    {
      id: "cuentas",
      label: "Resumen de cuentas",
      description: "Saldo disponible y vista rápida de tus cuentas de dinero",
      visible: false,
    },
  ];
}

function hydrateWidgets(saved: unknown, tipoEspacio: TipoEspacio = "mixto"): WidgetItem[] {
  const defaults = getDefaultWidgets(tipoEspacio);
  if (!Array.isArray(saved)) return defaults;

  const defaultsMap = new Map(defaults.map((w) => [w.id, w]));
  const result: WidgetItem[] = [];
  const seen = new Set<WidgetKey>();

  for (const raw of saved) {
    if (!raw || typeof raw !== "object") continue;
    const obj = raw as { id?: unknown; visible?: unknown };
    const id = obj.id as WidgetKey;
    const def = defaultsMap.get(id);
    if (!def || seen.has(id)) continue;
    seen.add(id);
    result.push({
      ...def,
      visible: typeof obj.visible === "boolean" ? obj.visible : def.visible,
    });
  }

  for (const def of defaults) {
    if (!seen.has(def.id)) {
      result.push(def);
    }
  }

  return result;
}

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function ModalPersonalizarDashboard({
  widgets,
  tipoEspacio,
  prestamosCount = 0,
  onSave,
  onClose,
}: {
  widgets: WidgetItem[];
  tipoEspacio: TipoEspacio;
  prestamosCount?: number;
  onSave: (newWidgets: WidgetItem[]) => void;
  onClose: () => void;
}) {
  const [items, setItems] = useState<WidgetItem[]>(() => hydrateWidgets(widgets, tipoEspacio));
  const activeCount = items.filter((item) => item.visible).length;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const toggleVisible = (id: WidgetKey) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, visible: !item.visible } : item))
    );
  };

  const move = (index: number, direction: "up" | "down") => {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const copy = [...prev];
      const [removed] = copy.splice(index, 1);
      copy.splice(target, 0, removed);
      return copy;
    });
  };

  const handleApply = () => {
    onSave(items);
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-[60] bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Personalizar indicadores del panel"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
        className="bg-surface-container-lowest border-t sm:border border-surface-container-high/80 rounded-t-3xl sm:rounded-2xl max-w-lg w-full p-4 sm:p-6 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-6 shadow-2xl space-y-4 max-h-[88dvh] flex flex-col will-change-transform"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle visual móvil */}
        <div className="flex justify-center sm:hidden -mt-1 -mb-2" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-outline-variant/60" />
        </div>

        <div className="flex items-start justify-between gap-3 pb-3 border-b border-surface-container-low">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Sliders className="w-4.5 h-4.5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-heading text-base sm:text-lg font-bold text-on-surface leading-tight">
                  Personalizar indicadores
                </h2>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-primary/10 text-primary tabular-nums">
                  {activeCount} de {items.length} activos
                </span>
              </div>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Activa, oculta o reordena los bloques de tu inicio.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar personalización"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="space-y-2 overflow-y-auto overscroll-contain pr-0.5 flex-1">
          {items.map((item, index) => {
            const visual = WIDGET_VISUALS[item.id];
            const ItemIcon = visual.icon;
            const showPersonalHint =
              tipoEspacio === "personal" && prestamosCount === 0 && item.id === "prestamos";

            return (
              <div
                key={item.id}
                onClick={() => toggleVisible(item.id)}
                className={`p-3 sm:p-3.5 rounded-xl border transition-all flex items-center justify-between gap-2.5 sm:gap-3 cursor-pointer select-none ${
                  item.visible
                    ? "bg-surface-container-lowest border-surface-container-high/80 hover:border-primary/35 shadow-2xs"
                    : "bg-surface-container-low/40 border-dashed border-surface-container-high/60 opacity-75 hover:opacity-95"
                }`}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${visual.colorClass}`}
                  >
                    <ItemIcon className="w-4.5 h-4.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-xs sm:text-[13px] text-on-surface block leading-snug">
                      {item.label}
                    </span>
                    <span className="text-[11px] text-on-surface-variant block leading-snug line-clamp-2 mt-0.5">
                      {item.description}
                    </span>
                    {showPersonalHint && (
                      <span className="inline-flex items-center mt-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-surface-container text-on-surface-variant">
                        Visible al registrar préstamos
                      </span>
                    )}
                  </div>
                </div>

                <div
                  className="flex items-center gap-1.5 sm:gap-2 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => move(index, "up")}
                      disabled={index === 0}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container disabled:opacity-25 cursor-pointer disabled:cursor-not-allowed transition-colors"
                      title="Mover arriba"
                      aria-label={`Mover ${item.label} arriba`}
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(index, "down")}
                      disabled={index === items.length - 1}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container disabled:opacity-25 cursor-pointer disabled:cursor-not-allowed transition-colors"
                      title="Mover abajo"
                      aria-label={`Mover ${item.label} abajo`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={item.visible}
                    aria-label={`${item.visible ? "Ocultar" : "Mostrar"} ${item.label}`}
                    onClick={() => toggleVisible(item.id)}
                    className={`relative inline-flex h-6 w-10 items-center rounded-full transition-colors cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                      item.visible ? "bg-primary" : "bg-surface-container-highest"
                    }`}
                  >
                    <span
                      className={`inline-block h-4.5 w-4.5 rounded-full bg-white shadow-xs transition-transform ${
                        item.visible ? "translate-x-[18px]" : "translate-x-[3px]"
                      }`}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-3 border-t border-surface-container-low flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setItems((prev) => prev.map((w) => ({ ...w, visible: true })))}
              className="h-7 px-2.5 rounded-full bg-surface-container-low hover:bg-primary/10 text-primary text-[11px] font-semibold transition-colors cursor-pointer"
            >
              Todos
            </button>
            <button
              type="button"
              onClick={() => setItems((prev) => prev.map((w) => ({ ...w, visible: false })))}
              className="h-7 px-2.5 rounded-full bg-surface-container-low hover:bg-surface-container text-on-surface-variant hover:text-on-surface text-[11px] font-semibold transition-colors cursor-pointer"
            >
              Ocultar
            </button>
            <button
              type="button"
              onClick={() => setItems(getDefaultWidgets(tipoEspacio))}
              className="h-7 px-2.5 rounded-full bg-surface-container-low hover:bg-surface-container text-on-surface-variant hover:text-on-surface text-[11px] font-semibold transition-colors cursor-pointer"
            >
              Por defecto
            </button>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-initial h-9 px-3.5 rounded-xl border border-surface-container-high/80 text-on-surface-variant hover:text-on-surface hover:bg-surface-container text-xs font-semibold transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="flex-1 sm:flex-initial h-9 px-4 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              Guardar cambios
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Componentes de Vistas por Página ─────────────────────────────────────────

function DashboardView({
  cuentas,
  prestamos,
  movimientos,
  totals,
  openModal,
  onOpenKardex,
  onVerNota,
  setSuccessNotice,
}: {
  cuentas: Cuenta[];
  prestamos: Prestamo[];
  movimientos: Movimiento[];
  totals: ReturnType<typeof Object.assign>;
  openModal: (
    m: "loan" | "payment" | "movement" | "account",
    preset?: { loanId?: string; contactId?: string; movementType?: "ingreso" | "gasto" | "transferencia" | "ajuste" },
  ) => void;
  onOpenKardex: (loanId: string) => void;
  onVerNota: (titulo: string, subtitulo?: string, texto?: string | null) => void;
  setSuccessNotice: (msg: string | null) => void;
}) {
  const { tipoEspacio, zonaHoraria } = useEspacio();
  const mounted = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);
  const [widgets, setWidgets] = useState<WidgetItem[]>(() => {
    try {
      const saved = localStorage.getItem("finpal_dashboard_widgets_v1");
      if (saved) {
        return hydrateWidgets(JSON.parse(saved), tipoEspacio);
      }
    } catch {}
    return getDefaultWidgets(tipoEspacio);
  });
  const [modalPersonalizar, setModalPersonalizar] = useState(false);
  const [activeMobileWidgetId, setActiveMobileWidgetId] = useState<WidgetKey | null>(null);
  const [draggedWidgetIndex, setDraggedWidgetIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [canDragIndex, setCanDragIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!activeMobileWidgetId) return;
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && !target.closest("[data-widget-card]")) {
        setActiveMobileWidgetId(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveMobileWidgetId(null);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown, { passive: true });
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeMobileWidgetId]);

  const hydratedWidgets = useMemo(
    () => hydrateWidgets(widgets, tipoEspacio),
    [widgets, tipoEspacio]
  );

  const saveWidgets = useCallback(
    (newWidgets: WidgetItem[]) => {
      const clean = hydrateWidgets(newWidgets, tipoEspacio);
      setWidgets(clean);
      try {
        localStorage.setItem("finpal_dashboard_widgets_v1", JSON.stringify(clean));
      } catch {}
    },
    [tipoEspacio]
  );

  const upcoming = prestamos.filter((p) => p.estado !== "pagado").slice(0, 6);
  const prestamosToShow = upcoming.length > 0 ? upcoming : prestamos.slice(0, 6);
  const visibleWidgets = useMemo(
    () => hydratedWidgets.filter((w) => w.visible),
    [hydratedWidgets]
  );
  const renderedWidgets = useMemo(
    () =>
      visibleWidgets.filter(
        (w) => !(w.id === "prestamos" && tipoEspacio === "personal" && prestamos.length === 0)
      ),
    [visibleWidgets, tipoEspacio, prestamos.length]
  );

  const reorderRenderedWidgets = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex || toIndex < 0 || toIndex >= renderedWidgets.length) return;
    const renderedIds = new Set(renderedWidgets.map((w) => w.id));
    const reordered = [...renderedWidgets];
    const [moved] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, moved);
    const others = hydratedWidgets.filter((w) => !renderedIds.has(w.id));
    saveWidgets([...reordered, ...others]);
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedWidgetIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", index.toString());
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (draggedWidgetIndex !== null && dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedWidgetIndex !== null && draggedWidgetIndex !== targetIndex) {
      reorderRenderedWidgets(draggedWidgetIndex, targetIndex);
    }
    setDraggedWidgetIndex(null);
    setDragOverIndex(null);
    setCanDragIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedWidgetIndex(null);
    setDragOverIndex(null);
    setCanDragIndex(null);
  };

  const moveWidget = (vIndex: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? vIndex - 1 : vIndex + 1;
    reorderRenderedWidgets(vIndex, targetIndex);
  };

  const removeWidget = (id: WidgetKey) => {
    saveWidgets(hydratedWidgets.map((w) => (w.id === id ? { ...w, visible: false } : w)));
    setActiveMobileWidgetId(null);
    setSuccessNotice("Indicador ocultado del inicio");
  };

  const currentMonthPrefix = getLocalDateString(new Date(), zonaHoraria).slice(0, 7);
  const { ingresosMes, gastosMes, balanceMes } = useMemo(() => {
    let ingresos = 0;
    let gastos = 0;
    for (const m of movimientos) {
      if (!m.ocurrido_en?.startsWith(currentMonthPrefix)) continue;
      const amt = Number(m.monto || 0);
      if (m.tipo === "ingreso") ingresos += amt;
      else if (m.tipo === "gasto") gastos += amt;
    }
    return {
      ingresosMes: ingresos,
      gastosMes: gastos,
      balanceMes: ingresos - gastos,
    };
  }, [movimientos, currentMonthPrefix]);

  return (
    <div className="space-y-6">
      {/* Cabecera del Dashboard */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24 }}
        className="flex items-start sm:items-center justify-between gap-3 pb-4 border-b border-surface-container-high/60"
      >
        <div className="min-w-0">
          <h1 className="font-heading text-2xl sm:text-[1.65rem] font-extrabold text-on-surface tracking-tight leading-tight">
            Panel de control
          </h1>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-0.5">
            {tipoEspacio === "personal"
              ? "Cuentas, ingresos, gastos y flujo del mes."
              : tipoEspacio === "prestamos"
              ? "Liquidez, cartera y cobros programados."
              : "Finanzas personales, liquidez y préstamos."}
          </p>
        </div>

        {/* Acciones rápidas en desktop (en móvil viven en el botón + del dock inferior) + utilidades siempre visibles */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden md:flex items-center gap-2">
            {tipoEspacio !== "prestamos" && (
              <>
                <button
                  className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl bg-surface-container-lowest hover:bg-emerald-500/10 border border-surface-container-high/80 hover:border-emerald-500/35 text-emerald-700 dark:text-emerald-400 font-semibold text-xs transition-all cursor-pointer whitespace-nowrap"
                  type="button"
                  onClick={() => openModal("movement", { movementType: "ingreso" })}
                >
                  <ArrowDownLeft className="w-4 h-4 shrink-0" />
                  <span>Ingreso</span>
                </button>
                <button
                  className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl bg-surface-container-lowest hover:bg-rose-500/10 border border-surface-container-high/80 hover:border-rose-500/35 text-rose-600 dark:text-rose-400 font-semibold text-xs transition-all cursor-pointer whitespace-nowrap"
                  type="button"
                  onClick={() => openModal("movement", { movementType: "gasto" })}
                >
                  <ArrowUpRight className="w-4 h-4 shrink-0" />
                  <span>Gasto</span>
                </button>
              </>
            )}
            {tipoEspacio !== "personal" && (
              <>
                <button
                  className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl border border-surface-container-high/80 bg-surface-container-lowest hover:bg-surface-container text-on-surface font-semibold text-xs transition-all cursor-pointer whitespace-nowrap"
                  type="button"
                  onClick={() => openModal("payment")}
                >
                  <ReceiptText className="w-4 h-4 text-primary shrink-0" />
                  <span>Cobro</span>
                </button>
                <button
                  className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-semibold text-xs shadow-xs transition-all cursor-pointer whitespace-nowrap"
                  type="button"
                  onClick={() => openModal("loan")}
                >
                  <Plus className="w-4 h-4 shrink-0" />
                  <span>Préstamo</span>
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setModalPersonalizar(true)}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-xl border border-surface-container-high/80 bg-surface-container-lowest hover:bg-surface-container text-on-surface-variant hover:text-primary transition-all cursor-pointer"
            title="Personalizar indicadores del panel"
            aria-label="Personalizar indicadores del panel"
          >
            <Sliders className="w-4 h-4 shrink-0" />
            <span className="hidden xl:inline text-xs font-semibold">Indicadores</span>
            {visibleWidgets.length < hydratedWidgets.length && (
              <span className="px-1.5 py-0.5 rounded-md bg-primary/10 text-primary text-[10px] font-bold tabular-nums leading-none">
                {visibleWidgets.length}/{hydratedWidgets.length}
              </span>
            )}
          </button>
        </div>
      </motion.div>

      {/* Si el usuario desactivó todas las tarjetas, mostrar canvas limpio */}
      {renderedWidgets.length === 0 ? (
        <div className="bg-surface-container-lowest border-2 border-dashed border-surface-container-high/80 rounded-3xl p-8 sm:p-14 text-center max-w-xl mx-auto my-6 space-y-4 shadow-2xs">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto shadow-2xs">
            <Sparkles className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-heading text-lg sm:text-xl font-bold text-on-surface">Tu panel está despejado</h3>
            <p className="text-xs sm:text-sm text-on-surface-variant max-w-sm mx-auto leading-relaxed">
              Diseña tu propio inicio agregando únicamente los indicadores y reportes que desees ver día a día.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalPersonalizar(true)}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold shadow-xs transition-all cursor-pointer whitespace-nowrap"
          >
            <Sliders className="w-4 h-4 shrink-0" />
            <span>Añadir indicadores al panel</span>
          </button>
        </div>
      ) : (
        /* Renderizado dinámico y reordenable de widgets (ancho completo + píldora flotante) */
        <div className="flex flex-col gap-5">
          {renderedWidgets.map((w, vIndex) => {
            const renderContent = () => {
              if (w.id === "kpis") {
                const kpiCards: Array<{
                  label: string;
                  value: number;
                  icon: typeof WalletCards;
                  colorClass: string;
                  cardTint: string;
                  valueClass: string;
                  subClass: string;
                  sub: string;
                  href: string;
                  prefix?: string;
                }> =
                  tipoEspacio === "personal"
                    ? [
                        {
                          label: "En cuentas",
                          value: totals.available,
                          icon: WalletCards,
                          colorClass: "kpi-icon-emerald",
                          cardTint: "from-emerald-500/[0.08] via-emerald-500/[0.02] to-transparent hover:border-emerald-500/45",
                          valueClass: "text-on-surface",
                          subClass: "text-emerald-700 dark:text-emerald-400",
                          sub: "Liquidez disponible",
                          href: "/cuentas",
                        },
                        {
                          label: "Ingresos mes",
                          value: ingresosMes,
                          icon: ArrowDownLeft,
                          colorClass: "kpi-icon-teal",
                          cardTint: "from-teal-500/[0.08] via-teal-500/[0.02] to-transparent hover:border-teal-500/45",
                          valueClass: "text-emerald-700 dark:text-emerald-400",
                          subClass: "text-on-surface-variant",
                          sub: "Entradas registradas",
                          href: "/movimientos",
                        },
                        {
                          label: "Gastos mes",
                          value: gastosMes,
                          icon: ArrowUpRight,
                          colorClass: "kpi-icon-rose",
                          cardTint: "from-rose-500/[0.08] via-rose-500/[0.02] to-transparent hover:border-rose-500/45",
                          valueClass: "text-rose-600 dark:text-rose-400",
                          subClass: "text-on-surface-variant",
                          sub: ingresosMes > 0 ? `${Math.round((gastosMes / ingresosMes) * 100)}% de tus ingresos` : "Salidas del mes",
                          href: "/movimientos",
                        },
                        {
                          label: "Balance mes",
                          value: balanceMes,
                          icon: Scale,
                          colorClass: "kpi-icon-blue",
                          cardTint: "from-blue-500/[0.08] via-blue-500/[0.02] to-transparent hover:border-blue-500/45",
                          valueClass: balanceMes >= 0 ? "text-primary" : "text-rose-600 dark:text-rose-400",
                          subClass: balanceMes >= 0 ? "text-primary font-semibold" : "text-rose-600 dark:text-rose-400 font-semibold",
                          sub: balanceMes >= 0 ? "Superávit neto" : "Déficit del mes",
                          href: "/movimientos",
                          prefix: balanceMes >= 0 ? "+" : "",
                        },
                      ]
                    : tipoEspacio === "mixto"
                    ? [
                        {
                          label: "En cuentas",
                          value: totals.available,
                          icon: WalletCards,
                          colorClass: "kpi-icon-emerald",
                          cardTint: "from-emerald-500/[0.08] via-emerald-500/[0.02] to-transparent hover:border-emerald-500/45",
                          valueClass: "text-on-surface",
                          subClass: "text-emerald-700 dark:text-emerald-400",
                          sub: "Liquidez disponible",
                          href: "/cuentas",
                        },
                        {
                          label: "Ingresos mes",
                          value: ingresosMes,
                          icon: ArrowDownLeft,
                          colorClass: "kpi-icon-teal",
                          cardTint: "from-teal-500/[0.08] via-teal-500/[0.02] to-transparent hover:border-teal-500/45",
                          valueClass: "text-emerald-700 dark:text-emerald-400",
                          subClass: balanceMes >= 0 ? "text-primary" : "text-rose-600 dark:text-rose-400",
                          sub: `Balance: ${balanceMes >= 0 ? "+" : ""}${money(balanceMes)}`,
                          href: "/movimientos",
                        },
                        {
                          label: "Gastos mes",
                          value: gastosMes,
                          icon: ArrowUpRight,
                          colorClass: "kpi-icon-rose",
                          cardTint: "from-rose-500/[0.08] via-rose-500/[0.02] to-transparent hover:border-rose-500/45",
                          valueClass: "text-rose-600 dark:text-rose-400",
                          subClass: "text-on-surface-variant",
                          sub: ingresosMes > 0 ? `${Math.round((gastosMes / ingresosMes) * 100)}% de tus ingresos` : "Salidas del mes",
                          href: "/movimientos",
                        },
                        {
                          label: "Por cobrar",
                          value: totals.pending,
                          icon: HandCoins,
                          colorClass: "kpi-icon-amber",
                          cardTint: "from-amber-500/[0.08] via-amber-500/[0.02] to-transparent hover:border-amber-500/45",
                          valueClass: "text-on-surface",
                          subClass: "text-amber-600 dark:text-amber-400 font-semibold",
                          sub: `${totals.activeLoansCount} ${totals.activeLoansCount === 1 ? "activo" : "activos"} · ${money(totals.interestPaid ?? 0)} int.`,
                          href: "/prestamos",
                        },
                      ]
                    : [
                        {
                          label: "En cuentas",
                          value: totals.available,
                          icon: WalletCards,
                          colorClass: "kpi-icon-emerald",
                          cardTint: "from-emerald-500/[0.08] via-emerald-500/[0.02] to-transparent hover:border-emerald-500/45",
                          valueClass: "text-on-surface",
                          subClass: "text-emerald-700 dark:text-emerald-400",
                          sub: "Liquidez disponible",
                          href: "/cuentas",
                        },
                        {
                          label: "Por cobrar",
                          value: totals.pending,
                          icon: HandCoins,
                          colorClass: "kpi-icon-amber",
                          cardTint: "from-amber-500/[0.08] via-amber-500/[0.02] to-transparent hover:border-amber-500/45",
                          valueClass: "text-on-surface",
                          subClass: "text-amber-600 dark:text-amber-400 font-semibold",
                          sub: `${totals.activeLoansCount} ${totals.activeLoansCount === 1 ? "préstamo activo" : "préstamos activos"}`,
                          href: "/prestamos",
                        },
                        {
                          label: "Ya cobrado",
                          value: totals.collected,
                          icon: BadgeCheck,
                          colorClass: "kpi-icon-teal",
                          cardTint: "from-teal-500/[0.08] via-teal-500/[0.02] to-transparent hover:border-teal-500/45",
                          valueClass: "text-emerald-700 dark:text-emerald-400",
                          subClass: "text-on-surface-variant",
                          sub: `${totals.paidLoansCount} saldado${totals.paidLoansCount !== 1 ? "s" : ""}`,
                          href: "/pagos",
                        },
                        {
                          label: "Intereses",
                          value: totals.interestPaid,
                          icon: Percent,
                          colorClass: "kpi-icon-blue",
                          cardTint: "from-blue-500/[0.08] via-blue-500/[0.02] to-transparent hover:border-blue-500/45",
                          valueClass: "text-primary",
                          subClass: "text-blue-600 dark:text-blue-400 font-semibold",
                          sub: "Rendimiento acumulado",
                          href: "/pagos",
                        },
                      ];

                return (
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {kpiCards.map((kpi, i) => {
                      const Ic = kpi.icon;
                      return (
                        <motion.div
                          key={kpi.label}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.03 }}
                          className="min-w-0"
                        >
                          <Link
                            href={kpi.href}
                            className={`group bg-surface-container-lowest bg-gradient-to-br ${kpi.cardTint} rounded-2xl p-3.5 sm:p-5 border border-surface-container-high/80 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-2.5 h-full`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-on-surface-variant whitespace-nowrap truncate">
                                {kpi.label}
                              </span>
                              <span
                                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0 shadow-2xs ${kpi.colorClass}`}
                              >
                                <Ic className="w-4 h-4" />
                              </span>
                            </div>
                            <div className="min-w-0">
                              <div
                                className={`font-heading text-lg sm:text-2xl font-extrabold tracking-tight tabular-nums truncate ${kpi.valueClass}`}
                              >
                                {kpi.prefix ?? ""}
                                {money(kpi.value)}
                              </div>
                              <p className={`mt-1 text-[11px] truncate tabular-nums ${kpi.subClass}`}>
                                {kpi.sub}
                              </p>
                            </div>
                          </Link>
                        </motion.div>
                      );
                    })}
                  </div>
                );
              }

              if (w.id === "regla_presupuesto") {
                return (
                  <BudgetRuleWidget
                    movimientos={movimientos}
                    zonaHoraria={zonaHoraria}
                    compact
                  />
                );
              }

              if (w.id === "prestamos") {
                return (
                  <section className="bg-surface-container-lowest border border-surface-container-high/80 rounded-2xl shadow-xs overflow-hidden">
                    <div className="px-4 py-3 bg-gradient-to-r from-amber-500/[0.08] via-amber-500/[0.02] to-transparent border-b border-surface-container-low flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-xl kpi-icon-amber flex items-center justify-center shrink-0">
                          <HandCoins className="w-4 h-4" />
                        </span>
                        <div className="flex items-center gap-2 min-w-0">
                          <h2 className="font-heading text-sm sm:text-base font-bold text-on-surface tracking-tight truncate">
                            Préstamos activos
                          </h2>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 tabular-nums shrink-0">
                            {prestamos.length}
                          </span>
                        </div>
                      </div>
                      <Link
                        href="/prestamos"
                        className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 shrink-0"
                      >
                        <span>Ver todos</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                    {prestamos.length === 0 ? (
                      <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <h4 className="font-heading text-sm font-bold text-on-surface">
                            Aún no tienes préstamos registrados
                          </h4>
                          <p className="text-xs text-on-surface-variant mt-0.5">
                            Registra un préstamo o venta en cuotas para seguir fechas de cobro e intereses.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => openModal("loan")}
                          className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container transition-colors cursor-pointer shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Nuevo préstamo</span>
                        </button>
                      </div>
                    ) : (
                      <div className="divide-y divide-surface-container-low">
                        {prestamosToShow.map((p) => {
                          const contactoNombre = rel(p.contactos)?.nombre ?? "—";
                          const balance = loanBalance(p);
                          const principal = Number(p.monto_principal) || 0;
                          const paidCapital = Number(p.monto_capital_pagado) || 0;
                          const pctPaid =
                            principal > 0 ? Math.min(100, Math.round((paidCapital / principal) * 100)) : 0;
                          const isLate = p.estado === "atrasado";
                          const isPaid = p.estado === "pagado";
                          const barColor = isPaid
                            ? "bg-emerald-500"
                            : isLate
                            ? "bg-rose-500"
                            : "bg-primary";
                          const dueText = p.vence_hoy
                            ? "Vence hoy"
                            : isLate
                            ? `Atraso ${p.dias_atraso}d`
                            : p.fecha_proximo_pago
                            ? formatDateEs(p.fecha_proximo_pago)
                            : `Día ${p.dia_pago}`;

                          return (
                            <div
                              key={p.id}
                              onClick={() => onOpenKardex(p.id)}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  onOpenKardex(p.id);
                                }
                              }}
                              className="flex flex-col gap-2 px-3.5 sm:px-4 py-3 sm:py-3.5 hover:bg-surface-container-low/50 transition-colors cursor-pointer group"
                            >
                              <div className="flex items-center justify-between gap-2.5 sm:gap-3">
                                <div className="flex items-center gap-3 min-w-0 flex-1">
                                  <ContactAvatar
                                    name={contactoNombre}
                                    size={36}
                                    className="rounded-full shrink-0"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2 min-w-0">
                                      <p className="font-semibold text-sm text-on-surface truncate group-hover:text-primary transition-colors">
                                        {contactoNombre}
                                      </p>
                                      {isLate && (
                                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold badge-atrasado shrink-0">
                                          <span className="safari-dot-red" aria-hidden="true" />
                                          Atraso
                                        </span>
                                      )}
                                      {p.vence_hoy && !isLate && (
                                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold badge-amber shrink-0">
                                          <span className="safari-dot-amber" aria-hidden="true" />
                                          Hoy
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-xs text-on-surface-variant truncate mt-0.5">
                                      {p.nombre} · <span className={isLate ? "text-error font-medium" : ""}>{dueText}</span>
                                    </p>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                                  <div className="text-right">
                                    <p className="font-mono text-sm font-extrabold text-on-surface tabular-nums">
                                      {money(balance > 0 ? balance : principal)}
                                    </p>
                                    <p className="text-[11px] text-outline hidden sm:block">
                                      {isPaid ? "Saldado" : p.cobra_interes ? `+${p.tasa_interes_mensual}% mes` : "Sin interés"}
                                    </p>
                                  </div>
                                  {!isPaid && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        openModal("payment", { loanId: p.id });
                                      }}
                                      className="h-8 px-2.5 sm:px-3 rounded-lg bg-primary text-on-primary hover:bg-primary-container text-xs font-semibold shadow-2xs transition-colors cursor-pointer shrink-0"
                                    >
                                      Cobrar
                                    </button>
                                  )}
                                </div>
                              </div>

                              {/* Barra fina de progreso de amortización */}
                              <div className="flex items-center gap-2.5 pl-12">
                                <div className="flex-1 h-1.5 rounded-full bg-surface-container-low overflow-hidden">
                                  <div
                                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                                    style={{ width: `${pctPaid}%` }}
                                  />
                                </div>
                                <span className="text-[10px] font-mono font-semibold text-on-surface-variant tabular-nums shrink-0">
                                  {pctPaid}%
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                );
              }

              if (w.id === "movimientos") {
                return (
                  <section className="bg-surface-container-lowest border border-surface-container-high/80 rounded-2xl shadow-xs overflow-hidden">
                    <div className="px-4 py-3 bg-gradient-to-r from-blue-500/[0.08] via-blue-500/[0.02] to-transparent border-b border-surface-container-low flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-xl kpi-icon-blue flex items-center justify-center shrink-0">
                          <ArrowLeftRight className="w-4 h-4" />
                        </span>
                        <div className="flex items-center gap-2 min-w-0">
                          <h2 className="font-heading text-sm sm:text-base font-bold text-on-surface tracking-tight truncate">
                            Movimientos recientes
                          </h2>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/15 text-blue-700 dark:text-blue-300 tabular-nums shrink-0">
                            {movimientos.length}
                          </span>
                        </div>
                      </div>
                      <Link
                        href="/movimientos"
                        className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 shrink-0"
                      >
                        <span>Ver todos</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                    {movimientos.length === 0 ? (
                      <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <h4 className="font-heading text-sm font-bold text-on-surface">
                            Aún no tienes movimientos registrados
                          </h4>
                          <p className="text-xs text-on-surface-variant mt-0.5">
                            Registra un ingreso, gasto o transferencia para seguir tu flujo de caja.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => openModal("movement")}
                          className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container transition-colors cursor-pointer shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Nuevo movimiento</span>
                        </button>
                      </div>
                    ) : (
                      <div className="divide-y divide-surface-container-low">
                        {movimientos.slice(0, 5).map((m) => {
                          const isPositive = ["ingreso", "pago_prestamo", "transferencia_entrada"].includes(m.tipo)
                            || (m.tipo === "ajuste" && m.ajuste_sentido === "sumar");
                          const badge = getTipoMovimientoBadge(m.tipo, m.ajuste_sentido);
                          const cuentaNombre = (Array.isArray(m.cuentas_dinero)
                            ? (m.cuentas_dinero[0] as unknown as { nombre?: string })?.nombre
                            : (m.cuentas_dinero as unknown as { nombre?: string })?.nombre) ?? "—";
                          return (
                            <div
                              key={m.id}
                              className="flex items-center justify-between gap-3 px-3.5 sm:px-4 py-3 hover:bg-surface-container-low/50 transition-colors"
                            >
                              <div className="flex items-center gap-3 min-w-0 flex-1">
                                <div
                                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                    isPositive ? "kpi-icon-emerald" : "kpi-icon-rose"
                                  }`}
                                >
                                  {isPositive ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <p className="text-sm font-semibold text-on-surface truncate">
                                      {fixSpanishEncoding(m.descripcion || badge.label)}
                                    </p>
                                    <span
                                      className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold shrink-0 ${badge.badgeClass}`}
                                    >
                                      {badge.label}
                                    </span>
                                  </div>
                                  <p className="text-xs text-on-surface-variant truncate">
                                    {formatDateEs(m.ocurrido_en)} · {cuentaNombre}
                                  </p>
                                </div>
                              </div>
                              <span
                                className={`font-mono text-sm font-extrabold shrink-0 whitespace-nowrap tabular-nums ${
                                  isPositive ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                                }`}
                              >
                                {isPositive ? "+" : "−"}{money(Number(m.monto))}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                );
              }

              if (w.id === "cuentas") {
                const totalLiquidez = Number(totals.available) || 0;
                return (
                  <section className="bg-surface-container-lowest border border-surface-container-high/80 rounded-2xl shadow-xs overflow-hidden">
                    <div className="px-4 py-3 bg-gradient-to-r from-violet-500/[0.08] via-violet-500/[0.02] to-transparent border-b border-surface-container-low flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-xl kpi-icon-violet flex items-center justify-center shrink-0">
                          <WalletCards className="w-4 h-4" />
                        </span>
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <h2 className="font-heading text-sm sm:text-base font-bold text-on-surface tracking-tight truncate">
                            Cuentas
                          </h2>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-500/15 text-violet-700 dark:text-violet-300 tabular-nums shrink-0">
                            {money(totalLiquidez)}
                          </span>
                        </div>
                      </div>
                      <Link
                        href="/cuentas"
                        className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 shrink-0"
                      >
                        <span>Ver todas</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                    {cuentas.length === 0 ? (
                      <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <h4 className="font-heading text-sm font-bold text-on-surface">
                            Aún no tienes cuentas registradas
                          </h4>
                          <p className="text-xs text-on-surface-variant mt-0.5">
                            Crea una cuenta de efectivo, banco o billetera digital para controlar tu liquidez.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => openModal("account")}
                          className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container transition-colors cursor-pointer shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Nueva cuenta</span>
                        </button>
                      </div>
                    ) : (
                      <div className="p-3.5 sm:p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {cuentas.slice(0, 6).map((c, idx) => {
                          const cfg = TIPO_CONFIG[c.tipo] ?? { label: c.tipo, icon: Wallet, desc: "" };
                          const CuentaIcon = cfg.icon;
                          const accentColor = ACCOUNT_WIDGET_COLORS[idx % ACCOUNT_WIDGET_COLORS.length];
                          const pct =
                            totalLiquidez > 0
                              ? Math.max(0, Math.min(100, Math.round((Number(c.saldo) / totalLiquidez) * 100)))
                              : 0;

                          return (
                            <Link
                              key={c.id}
                              href="/cuentas"
                              className="group bg-surface-container-low/40 hover:bg-surface-container-lowest border border-surface-container-high/70 hover:border-primary/40 hover:shadow-sm rounded-xl p-3.5 flex flex-col gap-2.5 transition-all"
                            >
                              <div className="flex items-center justify-between gap-2.5">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span
                                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                                    style={{
                                      backgroundColor: `${accentColor}1a`,
                                      color: accentColor,
                                    }}
                                  >
                                    <CuentaIcon className="w-4.5 h-4.5" />
                                  </span>
                                  <div className="min-w-0">
                                    <p className="font-semibold text-sm text-on-surface truncate group-hover:text-primary transition-colors">
                                      {c.nombre}
                                    </p>
                                    <span className="text-[11px] text-outline capitalize block truncate">
                                      {cfg.label}
                                    </span>
                                  </div>
                                </div>
                                <span
                                  className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md shrink-0"
                                  style={{
                                    backgroundColor: `${accentColor}18`,
                                    color: accentColor,
                                  }}
                                >
                                  {pct}%
                                </span>
                              </div>
                              <div className="space-y-1.5">
                                <p className="font-mono text-base font-extrabold text-on-surface tabular-nums truncate">
                                  {money(c.saldo)}
                                </p>
                                <div className="w-full h-1.5 bg-surface-container-high/60 rounded-full overflow-hidden">
                                  <div
                                    className="h-full rounded-full transition-all duration-500"
                                    style={{ width: `${pct}%`, backgroundColor: accentColor }}
                                  />
                                </div>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </section>
                );
              }

              return null;
            };

            return (
              <motion.div
                key={w.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: Math.min(vIndex * 0.04, 0.25), ease: "easeOut" }}
                className="flex flex-col min-w-0"
              >
                <div
                  data-widget-card={w.id}
                  draggable={canDragIndex === vIndex}
                  onDragStart={(e) => handleDragStart(e, vIndex)}
                  onDragOver={(e) => handleDragOver(e, vIndex)}
                  onDrop={(e) => handleDrop(e, vIndex)}
                  onDragEnd={handleDragEnd}
                  onClick={(e) => {
                    if ((e.target as HTMLElement).closest("a, button, input, select")) return;
                    setActiveMobileWidgetId((prev) => (prev === w.id ? null : w.id));
                  }}
                  className={`relative transition-all duration-200 group flex flex-col min-w-0 ${
                    draggedWidgetIndex === vIndex ? "opacity-45 scale-[0.99]" : "opacity-100"
                  } ${
                    dragOverIndex === vIndex && draggedWidgetIndex !== vIndex
                      ? "ring-2 ring-primary/40 rounded-2xl p-0.5"
                      : activeMobileWidgetId === w.id
                      ? "ring-2 ring-primary/35 rounded-2xl md:ring-0"
                      : ""
                  }`}
                >
                  {/* Píldora flotante: hover en desktop, clic/toque en el widget en móvil */}
                  <div
                    className={`flex absolute -top-3 left-1/2 -translate-x-1/2 z-10 items-center gap-0.5 h-6 px-1.5 rounded-full bg-surface-container-lowest/95 border border-surface-container-high shadow-sm text-on-surface-variant transition-opacity ${
                      activeMobileWidgetId === w.id
                        ? "opacity-100 pointer-events-auto"
                        : "opacity-0 pointer-events-none md:group-hover:opacity-100 md:group-hover:pointer-events-auto md:focus-within:opacity-100 md:focus-within:pointer-events-auto"
                    }`}
                  >
                    <button
                      type="button"
                      onMouseDown={() => setCanDragIndex(vIndex)}
                      onMouseUp={() => setCanDragIndex(null)}
                      onTouchStart={() => setCanDragIndex(vIndex)}
                      onTouchEnd={() => setCanDragIndex(null)}
                      className="hidden md:inline-flex items-center justify-center w-5 h-5 rounded-full cursor-grab active:cursor-grabbing hover:bg-surface-container hover:text-on-surface transition-colors"
                      title="Arrastrar para reordenar"
                      aria-label={`Arrastrar ${w.label}`}
                    >
                      <GripVertical className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveWidget(vIndex, "up")}
                      disabled={vIndex === 0}
                      className="inline-flex items-center justify-center w-5 h-5 rounded-full hover:bg-surface-container hover:text-on-surface disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer"
                      title="Mover arriba"
                      aria-label={`Mover ${w.label} arriba`}
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveWidget(vIndex, "down")}
                      disabled={vIndex === renderedWidgets.length - 1}
                      className="inline-flex items-center justify-center w-5 h-5 rounded-full hover:bg-surface-container hover:text-on-surface disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer"
                      title="Mover abajo"
                      aria-label={`Mover ${w.label} abajo`}
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-px h-3 bg-surface-container-high mx-0.5" aria-hidden="true" />
                    <button
                      type="button"
                      onClick={() => removeWidget(w.id)}
                      className="inline-flex items-center justify-center w-5 h-5 rounded-full hover:bg-rose-500/10 hover:text-rose-500 transition-colors cursor-pointer"
                      title="Ocultar del inicio"
                      aria-label={`Ocultar ${w.label}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Contenido del widget */}
                  <div className="flex-1 w-full min-w-0">
                    {renderContent()}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Modal para personalizar los indicadores del panel */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {modalPersonalizar && (
              <ModalPersonalizarDashboard
                widgets={hydratedWidgets}
                tipoEspacio={tipoEspacio}
                prestamosCount={prestamos.length}
                onSave={saveWidgets}
                onClose={() => setModalPersonalizar(false)}
              />
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}

function ContactosView({
  contactos,
  prestamos,
  openModal,
  openLoanForContact,
  onOpenFicha,
  espacioId,
  loadData,
  setSuccessNotice,
  onVerNota,
}: {
  contactos: Contacto[];
  prestamos: Prestamo[];
  openModal: () => void;
  openLoanForContact: (contactId: string) => void;
  onOpenFicha: (contacto: Contacto, tab: "ficha" | "editar") => void;
  espacioId: string;
  loadData: () => Promise<void>;
  setSuccessNotice: (msg: string | null) => void;
  onVerNota: (titulo: string, subtitulo?: string, texto?: string | null) => void;
}) {
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState<"todos" | "con_deuda" | "atrasados" | "sin_deuda">("todos");
  const [showArchivados, setShowArchivados] = useState(false);
  const [contactosArchivados, setContactosArchivados] = useState<Contacto[]>([]);
  const [loadingArchivados, setLoadingArchivados] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "compact">(() => {
    if (typeof window === "undefined") return "grid";
    try {
      return (localStorage.getItem("finpal_contactos_view") as "grid" | "compact") || "grid";
    } catch {
      return "grid";
    }
  });

  const cargarArchivados = useCallback(async () => {
    if (!espacioId) return;
    setLoadingArchivados(true);
    try {
      const data = await getContactosArchivados(espacioId);
      setContactosArchivados(data as Contacto[]);
    } finally {
      setLoadingArchivados(false);
    }
  }, [espacioId]);

  const toggleArchivados = async () => {
    const next = !showArchivados;
    setShowArchivados(next);
    if (next) await cargarArchivados();
  };

  const handleReactivar = async (contacto: Contacto) => {
    const res = await reactivarContacto(contacto.id, espacioId);
    if ("error" in res && res.error) {
      setSuccessNotice(res.error);
      return;
    }
    setSuccessNotice(`¡Contacto "${contacto.nombre}" reactivado!`);
    await loadData();
    await cargarArchivados();
  };

  const [pagina, setPagina] = useState(1);
  const [porPagina, setPorPagina] = useState(9);

  const contactosFiltrados = useMemo(() => {
    return contactos.filter((c) => {
      const allLoans = prestamos.filter((l) => rel(l.contactos)?.id === c.id);
      const activeLoans = allLoans.filter((l) => l.estado === "activo" || l.estado === "atrasado");
      const isLate = activeLoans.some((l) => l.estado === "atrasado");

      if (filtroEstado === "con_deuda" && activeLoans.length === 0) return false;
      if (filtroEstado === "atrasados" && !isLate) return false;
      if (filtroEstado === "sin_deuda" && activeLoans.length > 0) return false;

      if (busqueda.trim()) {
        const q = busqueda.toLowerCase().trim();
        const matchNombre = c.nombre.toLowerCase().includes(q);
        const matchTel = (c.telefono ?? "").toLowerCase().includes(q);
        const matchEmail = (c.email ?? "").toLowerCase().includes(q);
        if (!matchNombre && !matchTel && !matchEmail) return false;
      }
      return true;
    });
  }, [contactos, prestamos, filtroEstado, busqueda]);

  const totalPaginas = Math.max(1, Math.ceil(contactosFiltrados.length / porPagina));
  const paginaClamped = Math.min(pagina, totalPaginas);
  const contactosPaginados = useMemo(
    () => contactosFiltrados.slice((paginaClamped - 1) * porPagina, paginaClamped * porPagina),
    [contactosFiltrados, paginaClamped, porPagina]
  );

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-surface-container-high/60"
      >
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-on-surface">Contactos</h1>
          <p className="text-xs text-on-surface-variant mt-0.5">Directorio de personas, historial crediticio, deudas activas y contacto directo.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleArchivados}
            className={`h-9 px-3.5 rounded-xl border text-xs font-semibold shadow-2xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
              showArchivados
                ? "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                : "border-surface-container-high/80 bg-surface-container-lowest hover:bg-surface-container text-on-surface"
            }`}
          >
            <Archive className="w-4 h-4 shrink-0" />
            <span>{showArchivados ? "Ocultar archivados" : "Archivados"}</span>
          </button>
          <button className="flex-1 sm:flex-initial h-9 px-3.5 rounded-xl bg-primary text-on-primary text-xs font-semibold shadow-xs hover:bg-primary-container inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap" onClick={openModal}>
            <Plus className="w-4 h-4 shrink-0" /><span>Nuevo contacto</span>
          </button>
        </div>
      </motion.div>

      {/* Barra de Filtros, Búsqueda y Selector de Modo */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 bg-surface-container-low p-1 rounded-xl">
          {[
            { id: "todos", label: `Todos (${contactos.length})` },
            { id: "con_deuda", label: "Con deuda" },
            { id: "atrasados", label: "Con atraso" },
            { id: "sin_deuda", label: "Sin deuda" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFiltroEstado(f.id as typeof filtroEstado)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                filtroEstado === f.id
                  ? "bg-primary text-on-primary shadow-xs"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre, teléfono o correo..."
              className="w-full h-9 pl-9 pr-8 rounded-xl bg-surface-container-lowest border border-surface-container-high/80 text-xs text-on-surface focus:outline-none focus:border-primary"
            />
            {busqueda && (
              <button
                type="button"
                onClick={() => setBusqueda("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Conmutador de visualización */}
          <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => {
                setViewMode("grid");
                try { localStorage.setItem("finpal_contactos_view", "grid"); } catch {}
              }}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === "grid"
                  ? "bg-surface-container-lowest text-primary shadow-2xs"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
              title="Vista de cuadrícula de tarjetas de contactos"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode("compact");
                try { localStorage.setItem("finpal_contactos_view", "compact"); } catch {}
              }}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === "compact"
                  ? "bg-surface-container-lowest text-primary shadow-2xs"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
              title="Vista en lista compacta"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Lista vacía */}
      {contactosFiltrados.length === 0 ? (
        <div className="bg-surface-container-lowest border border-surface-container-high/70 rounded-2xl p-8 sm:p-12 text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant">
            <UsersRound className="w-6 h-6 text-primary" />
          </div>
          <h3 className="text-sm font-bold text-on-surface">
            {contactos.length === 0 ? "Sin contactos registrados aún" : "No se encontraron contactos"}
          </h3>
          <p className="text-xs text-on-surface-variant max-w-sm mx-auto">
            {contactos.length === 0
              ? "Registra personas con las que compartes gastos, préstamos o cobros para llevar un registro claro."
              : "Intenta cambiar el criterio de búsqueda o el filtro de estado."}
          </p>
        </div>
      ) : viewMode === "grid" ? (
        /* VISTA 1: Cuadrícula de Tarjetas Tech Minimalistas */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {contactosPaginados.map((c, i) => {
            const allLoans = prestamos.filter((l) => rel(l.contactos)?.id === c.id);
            const activeLoans = allLoans.filter((l) => l.estado === "activo" || l.estado === "atrasado");
            const paidLoans = allLoans.filter((l) => l.estado === "pagado");
            const balance = activeLoans.reduce((sum, l) => sum + loanBalance(l), 0);
            const isLate = activeLoans.some((l) => l.estado === "atrasado");

            return (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -2, transition: { duration: 0.16 } }}
                transition={{ duration: 0.22, delay: Math.min(i * 0.03, 0.25) }}
                className={`bg-surface-container-lowest bg-gradient-to-br border border-surface-container-high/80 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-3.5 group ${
                  activeLoans.length > 0
                    ? isLate
                      ? "from-rose-500/[0.08] via-rose-500/[0.02] to-transparent hover:border-rose-500/40"
                      : "from-emerald-500/[0.07] via-emerald-500/[0.01] to-transparent hover:border-emerald-500/40"
                    : "from-blue-500/[0.06] via-blue-500/[0.01] to-transparent hover:border-blue-500/40"
                }`}
              >
                {/* Cabecera del Contacto */}
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ContactAvatar name={c.nombre} size={40} className="rounded-full shadow-2xs shrink-0" />
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onOpenFicha(c, "ficha")}
                        className="font-bold text-sm text-on-surface hover:text-primary truncate block transition-colors text-left cursor-pointer"
                        title="Ver ficha 360°"
                      >
                        {c.nombre}
                      </button>
                      {c.telefono ? (
                        <a
                          href={`tel:${c.telefono}`}
                          className="text-[11px] text-on-surface-variant hover:text-primary transition-colors block truncate font-mono"
                          title="Llamar contacto"
                        >
                          {c.telefono}
                        </a>
                      ) : (
                        <span className="text-[11px] text-on-surface-variant/60 italic block">Sin teléfono</span>
                      )}
                    </div>
                  </div>

                  {/* Estado / Reputación con punto estilo Safari */}
                  <div className="shrink-0">
                    {activeLoans.length > 0 ? (
                      isLate ? (
                        <span className="badge-atrasado px-2 py-0.5 rounded-md text-[11px] font-semibold inline-flex items-center gap-1.5">
                          <span className="safari-dot-red" />
                          Atrasado
                        </span>
                      ) : (
                        <span className="badge-al-dia px-2 py-0.5 rounded-md text-[11px] font-semibold inline-flex items-center gap-1.5">
                          <span className="safari-dot-green" />
                          Al día
                        </span>
                      )
                    ) : (
                      <span className="badge-saldado px-2 py-0.5 rounded-md text-[11px] font-semibold inline-flex items-center gap-1.5">
                        <span className="safari-dot-blue" />
                        Sin deuda
                      </span>
                    )}
                  </div>
                </div>

                {/* Resumen Deuda Activa */}
                <div className="space-y-1.5 py-1">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[10px] text-on-surface-variant font-semibold uppercase tracking-wider">
                      Deuda Activa
                    </span>
                    <span className={`font-mono text-lg font-extrabold ${balance > 0 ? "text-primary" : "text-on-surface-variant/60"}`}>
                      {money(balance)}
                    </span>
                  </div>

                  {/* Micro-píldoras monocromáticas estilo Tech Stack (como la referencia) */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="tech-pill">
                      {allLoans.length} préstamo{allLoans.length === 1 ? "" : "s"}
                    </span>
                    {paidLoans.length > 0 && (
                      <span className="tech-pill text-emerald-600 dark:text-emerald-400">
                        {paidLoans.length} saldado{paidLoans.length === 1 ? "" : "s"}
                      </span>
                    )}
                    {c.email && (
                      <span className="tech-pill max-w-[140px] truncate" title={c.email}>
                        {c.email}
                      </span>
                    )}
                    {c.notas && (
                      <button
                        type="button"
                        onClick={() => onVerNota("Notas del contacto", c.nombre, c.notas)}
                        className="tech-pill hover:border-primary/40 cursor-pointer"
                        title="Ver notas"
                      >
                        <FileText className="w-3 h-3 text-primary shrink-0" />
                        <span className="truncate max-w-[110px]">{c.notas}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Acciones Rápidas Minimalistas (estilo Links GitHub / Tech) */}
                <div className="pt-2.5 border-t border-surface-container-high/50 flex items-center justify-between gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => onOpenFicha(c, "ficha")}
                    className="text-on-surface-variant hover:text-primary font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                    title="Ver ficha 360° e historial de operaciones"
                  >
                    <span>Ficha 360°</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenFicha(c, "editar")}
                      className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
                      title="Editar datos del contacto"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => openLoanForContact(c.id)}
                      className="px-2.5 py-1 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-all border border-primary/20 shadow-2xs active:scale-95"
                      title="Otorgar nuevo préstamo a este contacto"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Préstamo</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        /* VISTA 2: Lista Compacta Tech */
        <div className="space-y-2.5">
          {contactosPaginados.map((c, i) => {
            const allLoans = prestamos.filter((l) => rel(l.contactos)?.id === c.id);
            const activeLoans = allLoans.filter((l) => l.estado === "activo" || l.estado === "atrasado");
            const paidLoans = allLoans.filter((l) => l.estado === "pagado");
            const balance = activeLoans.reduce((sum, l) => sum + loanBalance(l), 0);
            const isLate = activeLoans.some((l) => l.estado === "atrasado");

            return (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -1, transition: { duration: 0.14 } }}
                transition={{ duration: 0.2, delay: Math.min(i * 0.02, 0.2) }}
                className="bg-surface-container-lowest border border-surface-container-high/80 rounded-xl p-3 sm:px-4 sm:py-3 shadow-2xs hover:shadow-xs transition-all flex flex-col md:flex-row md:items-center justify-between gap-3 overflow-hidden"
              >
                {/* Persona y datos */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <ContactAvatar name={c.nombre} size={36} className="rounded-full shadow-2xs shrink-0" />
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onOpenFicha(c, "ficha")}
                      className="font-bold text-sm text-on-surface hover:text-primary truncate block transition-colors text-left cursor-pointer"
                    >
                      {c.nombre}
                    </button>
                    <div className="flex items-center gap-2 text-xs text-on-surface-variant font-mono">
                      <span>{c.telefono || "Sin tel."}</span>
                      {c.notas && (
                        <button
                          type="button"
                          onClick={() => onVerNota("Notas del contacto", c.nombre, c.notas)}
                          className="text-primary hover:underline font-sans cursor-pointer text-[11px]"
                        >
                          Nota
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Píldoras informativas */}
                <div className="flex flex-wrap items-center gap-1.5 flex-1 md:justify-center">
                  <span className="tech-pill">{allLoans.length} préstamos</span>
                  {paidLoans.length > 0 && <span className="tech-pill text-emerald-600 dark:text-emerald-400">{paidLoans.length} saldados</span>}
                </div>

                {/* Saldo y Estado */}
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <span className="font-mono text-sm font-bold text-primary block">
                      {money(balance)}
                    </span>
                    <span className="text-[10px] text-on-surface-variant uppercase tracking-wider block">
                      Deuda activa
                    </span>
                  </div>

                  <div className="shrink-0">
                    {activeLoans.length > 0 ? (
                      isLate ? (
                        <span className="badge-atrasado px-2 py-0.5 rounded-md text-[11px] font-semibold inline-flex items-center gap-1.5">
                          <span className="safari-dot-red" />
                          Atrasado
                        </span>
                      ) : (
                        <span className="badge-al-dia px-2 py-0.5 rounded-md text-[11px] font-semibold inline-flex items-center gap-1.5">
                          <span className="safari-dot-green" />
                          Al día
                        </span>
                      )
                    ) : (
                      <span className="badge-saldado px-2 py-0.5 rounded-md text-[11px] font-semibold inline-flex items-center gap-1.5">
                        <span className="safari-dot-blue" />
                        Sin deuda
                      </span>
                    )}
                  </div>

                  {/* Acciones */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenFicha(c, "ficha")}
                      className="p-1.5 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors cursor-pointer"
                      title="Ver ficha 360°"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenFicha(c, "editar")}
                      className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
                      title="Editar contacto"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openLoanForContact(c.id)}
                      className="px-2.5 py-1 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-all border border-primary/20 shadow-2xs active:scale-95"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Préstamo</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <PaginationBar
        totalItems={contactosFiltrados.length}
        page={paginaClamped}
        pageSize={porPagina}
        onPageChange={setPagina}
        onPageSizeChange={setPorPagina}
      />
    </div>
  );
}

function PaginationBar({
  totalItems,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  options = [9, 18, 36],
}: {
  totalItems: number;
  page: number;
  pageSize: number;
  onPageChange: (nextPage: number) => void;
  onPageSizeChange: (nextSize: number) => void;
  options?: number[];
}) {
  if (totalItems <= options[0]) return null;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(safePage * pageSize, totalItems);

  const goTo = (next: number) => {
    onPageChange(next);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-surface-container-high/50 text-xs text-on-surface-variant">
      <div className="flex items-center gap-3">
        <span className="tabular-nums">
          Mostrando <strong className="text-on-surface">{start}–{end}</strong> de{" "}
          <strong className="text-on-surface">{totalItems}</strong>
        </span>
        <select
          aria-label="Elementos por página"
          value={pageSize}
          onChange={(e) => {
            onPageSizeChange(Number(e.target.value));
            onPageChange(1);
          }}
          className="h-8 pl-2.5 pr-7 rounded-lg bg-surface-container-lowest border border-surface-container-high/70 text-xs font-medium text-on-surface focus:outline-none focus:border-primary cursor-pointer"
        >
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt} / pág.
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => goTo(Math.max(1, safePage - 1))}
          disabled={safePage <= 1}
          aria-label="Página anterior"
          className="h-8 px-2.5 rounded-lg bg-surface-container-lowest border border-surface-container-high/70 text-on-surface hover:bg-surface-container disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 font-semibold transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Anterior</span>
        </button>

        <span className="px-2.5 font-mono text-xs font-semibold text-on-surface tabular-nums">
          {safePage} / {totalPages}
        </span>

        <button
          type="button"
          onClick={() => goTo(Math.min(totalPages, safePage + 1))}
          disabled={safePage >= totalPages}
          aria-label="Página siguiente"
          className="h-8 px-2.5 rounded-lg bg-surface-container-lowest border border-surface-container-high/70 text-on-surface hover:bg-surface-container disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 font-semibold transition-colors cursor-pointer"
        >
          <span className="hidden sm:inline">Siguiente</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

function EstadoPrestamoBadge({
  estado,
}: {
  estado: "activo" | "pagado" | "atrasado" | "cancelado";
}) {
  const meta =
    estado === "atrasado"
      ? { label: "Con atraso", dot: "safari-dot-red", badge: "badge-atrasado" }
      : estado === "pagado"
      ? { label: "Saldado", dot: "safari-dot-blue", badge: "badge-saldado" }
      : estado === "cancelado"
      ? { label: "Cancelado", dot: "w-1.5 h-1.5 rounded-full bg-slate-400", badge: "badge-neutral" }
      : { label: "Al día", dot: "safari-dot-green", badge: "badge-al-dia" };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold shrink-0 whitespace-nowrap ${meta.badge}`}
    >
      <span className={meta.dot} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}

function PrestamosView({
  prestamos,
  pagos,
  espacioId,
  loadData,
  setSuccessNotice,
  openModal,
  onCobrarPrestamo,
  onOpenKardex,
  onStatusChange,
  onVerNota,
}: {
  prestamos: Prestamo[];
  pagos: Pago[];
  espacioId: string;
  loadData: () => Promise<void>;
  setSuccessNotice: (msg: string | null) => void;
  openModal: () => void;
  onCobrarPrestamo: (loanId: string) => void;
  onOpenKardex: (loanId: string) => void;
  onStatusChange: (prestamoId: string, estado: "activo" | "pagado" | "atrasado" | "cancelado") => Promise<void>;
  onVerNota: (titulo: string, subtitulo?: string, texto?: string | null) => void;
}) {
  const [tab, setTab] = useState<"activos" | "pagados">("activos");
  const [busqueda, setBusqueda] = useState("");
  const [subFiltro, setSubFiltro] = useState<"todos" | "al_dia" | "atrasados">("todos");
  const [prestamoAAnular, setPrestamoAAnular] = useState<Prestamo | null>(null);
  const [isAnulandoPrestamo, setIsAnulandoPrestamo] = useState(false);

  const handleConfirmAnularPrestamo = async () => {
    if (!prestamoAAnular || !espacioId) return;
    setIsAnulandoPrestamo(true);
    try {
      const res = await anularPrestamo(prestamoAAnular.id, espacioId);
      if ("error" in res && res.error) {
        setSuccessNotice(res.error);
      } else if ("success" in res && res.success) {
        setSuccessNotice(res.message);
        await loadData();
      }
    } finally {
      setIsAnulandoPrestamo(false);
      setPrestamoAAnular(null);
    }
  };
  const [viewMode, setViewMode] = useState<"grid" | "compact">(() => {
    if (typeof window === "undefined") return "grid";
    try {
      return (localStorage.getItem("finpal_prestamos_view") as "grid" | "compact") || "grid";
    } catch {
      return "grid";
    }
  });

  const activos = prestamos.filter((p) => p.estado === "activo" || p.estado === "atrasado");
  const pagados = prestamos.filter((p) => p.estado === "pagado" || p.estado === "cancelado");
  const vencenHoy = activos.filter((p) => p.vence_hoy);
  const baseDisplayed = tab === "activos" ? activos : pagados;

  const metricasCartera = useMemo(() => {
    let capitalEnCalle = 0;
    let capitalHistoricoTotal = 0;
    let capitalEnMora = 0;
    let atrasadosCount = 0;
    let activosCount = 0;
    let interesCobradoTotal = 0;

    for (const p of prestamos) {
      const balance = loanBalance(p);
      const principal = Number(p.monto_principal) || 0;
      capitalHistoricoTotal += principal;
      interesCobradoTotal += Number(p.interes_pagado_total) || 0;

      if (p.estado !== "pagado" && p.estado !== "cancelado") {
        capitalEnCalle += balance;
        activosCount++;
        if (p.estado === "atrasado" || p.meses_atrasados > 0) {
          capitalEnMora += balance;
          atrasadosCount++;
        }
      }
    }

    return {
      capitalEnCalle,
      capitalHistoricoTotal,
      capitalEnMora,
      atrasadosCount,
      activosCount,
      interesCobradoTotal,
    };
  }, [prestamos]);

  const [pagina, setPagina] = useState(1);
  const [porPagina, setPorPagina] = useState(9);

  const displayed = useMemo(() => {
    return baseDisplayed.filter((l) => {
      if (tab === "activos") {
        if (subFiltro === "al_dia" && l.estado !== "activo") return false;
        if (subFiltro === "atrasados" && l.estado !== "atrasado") return false;
      }
      if (busqueda.trim()) {
        const q = busqueda.toLowerCase().trim();
        const contactoNombre = (rel(l.contactos)?.nombre ?? "").toLowerCase();
        const prestamoNombre = l.nombre.toLowerCase();
        if (!contactoNombre.includes(q) && !prestamoNombre.includes(q)) return false;
      }
      return true;
    });
  }, [baseDisplayed, tab, subFiltro, busqueda]);

  const totalPaginas = Math.max(1, Math.ceil(displayed.length / porPagina));
  const paginaClamped = Math.min(pagina, totalPaginas);
  const displayedPaginados = useMemo(
    () => displayed.slice((paginaClamped - 1) * porPagina, paginaClamped * porPagina),
    [displayed, paginaClamped, porPagina]
  );

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-surface-container-high/60"
      >
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-on-surface">Préstamos y Créditos</h1>
          <p className="text-xs text-on-surface-variant mt-0.5">Cartera de préstamos, ventas a crédito, amortizaciones y expedientes activos.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button className="flex-1 sm:flex-initial h-9 px-3.5 rounded-xl bg-primary text-on-primary text-xs font-semibold shadow-xs hover:bg-primary-container inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap" onClick={openModal}>
            <Plus className="w-4 h-4 shrink-0" /><span>Nuevo préstamo</span>
          </button>
        </div>
      </motion.div>

      {/* Resumen rápido de cartera */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
      >
        <div className="bg-surface-container-lowest bg-gradient-to-br from-amber-500/[0.08] via-amber-500/[0.02] to-transparent border border-surface-container-high/80 hover:border-amber-500/45 rounded-2xl p-3.5 sm:p-5 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-on-surface-variant whitespace-nowrap truncate">
              Por cobrar
            </span>
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl kpi-icon-amber flex items-center justify-center shrink-0 shadow-2xs">
              <HandCoins className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="font-heading text-lg sm:text-2xl font-extrabold text-on-surface tracking-tight tabular-nums truncate">
              {money(metricasCartera.capitalEnCalle)}
            </div>
            <p className="mt-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400 tabular-nums truncate">
              {metricasCartera.activosCount} {metricasCartera.activosCount === 1 ? "activo" : "activos"}
            </p>
          </div>
        </div>

        <div className="bg-surface-container-lowest bg-gradient-to-br from-blue-500/[0.08] via-blue-500/[0.02] to-transparent border border-surface-container-high/80 hover:border-blue-500/45 rounded-2xl p-3.5 sm:p-5 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-on-surface-variant whitespace-nowrap truncate">
              Colocado
            </span>
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl kpi-icon-blue flex items-center justify-center shrink-0 shadow-2xs">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="font-heading text-lg sm:text-2xl font-extrabold text-on-surface tracking-tight tabular-nums truncate">
              {money(metricasCartera.capitalHistoricoTotal)}
            </div>
            <p className="mt-1 text-[11px] text-on-surface-variant tabular-nums truncate">
              {prestamos.length} registrados
            </p>
          </div>
        </div>

        <div
          className={`bg-surface-container-lowest bg-gradient-to-br border rounded-2xl p-3.5 sm:p-5 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-2.5 ${
            metricasCartera.atrasadosCount > 0
              ? "from-rose-500/[0.09] via-rose-500/[0.02] to-transparent border-rose-500/35 hover:border-rose-500/55"
              : "from-emerald-500/[0.08] via-emerald-500/[0.02] to-transparent border-surface-container-high/80 hover:border-emerald-500/45"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-on-surface-variant whitespace-nowrap truncate">
              En atraso
            </span>
            <span
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0 shadow-2xs ${
                metricasCartera.atrasadosCount > 0 ? "kpi-icon-rose" : "kpi-icon-emerald"
              }`}
            >
              <AlertCircle className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div
              className={`font-heading text-lg sm:text-2xl font-extrabold tracking-tight tabular-nums truncate ${
                metricasCartera.atrasadosCount > 0
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-on-surface"
              }`}
            >
              {money(metricasCartera.capitalEnMora)}
            </div>
            <p
              className={`mt-1 text-[11px] font-semibold tabular-nums truncate ${
                metricasCartera.atrasadosCount > 0
                  ? "text-rose-600 dark:text-rose-400"
                  : "text-emerald-700 dark:text-emerald-400"
              }`}
            >
              {metricasCartera.atrasadosCount > 0
                ? `${metricasCartera.atrasadosCount} con atraso`
                : "Cartera al día"}
            </p>
          </div>
        </div>

        <div className="bg-surface-container-lowest bg-gradient-to-br from-teal-500/[0.08] via-teal-500/[0.02] to-transparent border border-surface-container-high/80 hover:border-teal-500/45 rounded-2xl p-3.5 sm:p-5 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-on-surface-variant whitespace-nowrap truncate">
              Intereses
            </span>
            <Link
              href="/reportes"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl kpi-icon-teal flex items-center justify-center shrink-0 shadow-2xs hover:scale-105 transition-transform"
              title="Ver gráficos de cartera en Reportes"
              aria-label="Ver gráficos de cartera en Reportes"
            >
              <BarChart3 className="w-4 h-4" />
            </Link>
          </div>
          <div>
            <div className="font-heading text-lg sm:text-2xl font-extrabold text-primary tracking-tight tabular-nums truncate">
              {money(metricasCartera.interesCobradoTotal)}
            </div>
            <p className="mt-1 text-[11px] text-teal-700 dark:text-teal-400 font-medium truncate">
              Rendimiento acumulado
            </p>
          </div>
        </div>
      </motion.div>

      {/* Barra de Búsqueda, Filtros y Conmutador de Vista (estándar Cobros) */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 bg-surface-container-low p-1 rounded-xl">
          {[
            { id: "por_cobrar", label: `Por cobrar (${activos.length})`, active: tab === "activos" && subFiltro === "todos" },
            { id: "al_dia", label: "Al día", active: tab === "activos" && subFiltro === "al_dia" },
            { id: "atrasados", label: "Con atraso", active: tab === "activos" && subFiltro === "atrasados" },
            { id: "saldados", label: `Saldados (${pagados.length})`, active: tab === "pagados" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setPagina(1);
                if (f.id === "saldados") {
                  setTab("pagados");
                  setSubFiltro("todos");
                } else {
                  setTab("activos");
                  setSubFiltro(f.id === "por_cobrar" ? "todos" : (f.id as "al_dia" | "atrasados"));
                }
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                f.active
                  ? "bg-primary text-on-primary shadow-xs"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar contacto o concepto..."
              className="w-full h-9 pl-9 pr-8 rounded-xl bg-surface-container-lowest border border-surface-container-high/80 text-xs text-on-surface focus:outline-none focus:border-primary"
            />
            {busqueda && (
              <button
                type="button"
                onClick={() => setBusqueda("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => {
                setViewMode("grid");
                try { localStorage.setItem("finpal_prestamos_view", "grid"); } catch {}
              }}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === "grid"
                  ? "bg-surface-container-lowest text-primary shadow-2xs"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
              title="Vista en tarjetas"
              aria-label="Vista en tarjetas"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode("compact");
                try { localStorage.setItem("finpal_prestamos_view", "compact"); } catch {}
              }}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === "compact"
                  ? "bg-surface-container-lowest text-primary shadow-2xs"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
              title="Vista en lista"
              aria-label="Vista en lista"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {vencenHoy.length > 0 && (
        <div className="flex items-center gap-2 px-1 text-xs text-amber-700 dark:text-amber-300">
          <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
          <p>
            <strong className="font-semibold">{vencenHoy.length} {vencenHoy.length === 1 ? "préstamo vence" : "préstamos vencen"} hoy</strong>
            <span className="text-on-surface-variant"> · Si no registras el cobro hoy, mañana pasará a atraso.</span>
          </p>
        </div>
      )}

      {/* Lista vacía */}
      {displayed.length === 0 ? (
        <div className="bg-surface-container-lowest border border-surface-container-high/70 rounded-2xl p-8 sm:p-12 text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant">
            <HandCoins className="w-6 h-6 text-primary" />
          </div>
          <h3 className="text-sm font-bold text-on-surface">
            {tab === "activos" ? "Sin préstamos activos por cobrar" : "Sin préstamos saldados"}
          </h3>
          <p className="text-xs text-on-surface-variant max-w-sm mx-auto">
            {tab === "activos"
              ? "No hay saldos pendientes en esta vista. Puedes otorgar un nuevo préstamo o cambiar los filtros."
              : "Los préstamos totalmente liquidados aparecerán aquí como historial."}
          </p>
        </div>
      ) : viewMode === "grid" ? (
        /* VISTA 1: Cuadrícula de Tarjetas Tech Minimalistas */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {displayedPaginados.map((l, i) => {
            const nombre = rel(l.contactos)?.nombre ?? "—";
            const isPaid = l.estado === "pagado" || l.estado === "cancelado";
            const saldo = loanBalance(l);
            const principal = Number(l.monto_principal);
            const pagadoCap = Number(l.monto_capital_pagado);
            const pctAmortizado = principal > 0 ? Math.min(100, Math.round((pagadoCap / principal) * 100)) : 0;

            return (
              <motion.div
                key={l.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -2, transition: { duration: 0.16 } }}
                transition={{ duration: 0.22, delay: Math.min(i * 0.03, 0.25) }}
                className={`bg-surface-container-lowest bg-gradient-to-br border rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-3.5 group ${
                  isPaid
                    ? "from-blue-500/[0.06] via-blue-500/[0.01] to-transparent border-surface-container-high/80 hover:border-blue-500/35 opacity-80"
                    : l.estado === "atrasado"
                    ? "from-rose-500/[0.08] via-rose-500/[0.02] to-transparent border-rose-500/30 hover:border-rose-500/50"
                    : l.vence_hoy
                    ? "from-amber-500/[0.08] via-amber-500/[0.02] to-transparent border-amber-500/30 hover:border-amber-500/50"
                    : "from-emerald-500/[0.07] via-emerald-500/[0.01] to-transparent border-surface-container-high/80 hover:border-emerald-500/40"
                }`}
              >
                {/* Cabecera de la tarjeta: Contacto + Estado */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <ContactAvatar name={nombre} size={40} className="rounded-full shadow-2xs shrink-0" />
                    <div className="min-w-0 flex-1">
                      <h4 className="font-bold text-sm text-on-surface truncate group-hover:text-primary transition-colors">
                        {nombre}
                      </h4>
                      <button
                        type="button"
                        onClick={() => onOpenKardex(l.id)}
                        className="text-xs text-on-surface-variant font-medium truncate block max-w-full hover:text-primary hover:underline transition-colors text-left cursor-pointer"
                        title="Abrir expediente del préstamo"
                      >
                        {l.nombre}
                      </button>
                    </div>
                  </div>

                  <div className="shrink-0">
                    <EstadoPrestamoBadge estado={l.estado} />
                  </div>
                </div>

                {/* Saldo y Amortización Visual Compacta */}
                <div className="space-y-3 py-1">
                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs text-on-surface-variant font-medium">
                        {tab === "activos" ? "Saldo por cobrar" : "Capital saldado"}
                      </span>
                      <span className="font-heading text-lg sm:text-xl font-extrabold text-primary tabular-nums">
                        {isPaid ? money(pagadoCap) : money(saldo)}
                      </span>
                    </div>

                    {/* Micro-barra de amortización */}
                    <div className="h-1.5 w-full bg-surface-container-high/60 rounded-full overflow-hidden flex">
                      <div
                        className="h-full bg-primary rounded-full transition-all duration-300"
                        style={{ width: `${pctAmortizado}%` }}
                      />
                    </div>
                  </div>

                  {/* Mini-grilla 2×2 clave-valor (estilo Mercury / Stripe, cero globos) */}
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 pt-1 text-xs">
                    <div className="min-w-0">
                      <span className="block text-[11px] text-outline">Original</span>
                      <span className="font-medium text-on-surface tabular-nums block truncate">
                        {money(principal)}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] text-outline">Interés</span>
                      <span className="font-medium text-on-surface tabular-nums block truncate">
                        {l.cobra_interes ? `${l.tasa_interes_mensual}% mensual` : "Sin interés"}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] text-outline">Amortizado</span>
                      <span className="font-medium text-on-surface tabular-nums block truncate">
                        {pctAmortizado}%{l.tipo_registro === "venta_credito" ? " · Crédito" : ""}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] text-outline">Próximo cobro</span>
                      <span className={`font-medium tabular-nums block truncate ${
                        l.vence_hoy
                          ? "text-amber-600 dark:text-amber-400 font-semibold"
                          : l.meses_atrasados > 0
                          ? "text-rose-600 dark:text-rose-400 font-semibold"
                          : "text-on-surface"
                      }`}>
                        {l.vence_hoy
                          ? "¡Vence hoy!"
                          : l.meses_atrasados > 0
                          ? `${l.meses_atrasados} venc. (${l.dias_atraso}d)`
                          : l.fecha_proximo_pago
                          ? formatDateEs(l.fecha_proximo_pago)
                          : "Al día"}
                      </span>
                    </div>
                  </div>

                  {l.notas && (
                    <button
                      type="button"
                      onClick={() => onVerNota("Notas del préstamo", `${nombre} · ${l.nombre}`, l.notas)}
                      className="inline-flex items-center gap-1.5 text-[11px] text-on-surface-variant hover:text-primary transition-colors cursor-pointer max-w-full"
                      title="Ver nota completa"
                    >
                      <FileText className="w-3 h-3 text-primary shrink-0" />
                      <span className="truncate">{l.notas}</span>
                    </button>
                  )}

                  {/* Desglose explícito de fechas vencidas para eliminar necesidad de calcular */}
                  {l.meses_atrasados > 0 && (() => {
                    const vencidas = (l.periodos_sugeridos ?? []).filter((p) => p.estado === "vencido");
                    if (vencidas.length === 0) return null;
                    return (
                      <div className="mt-1.5 p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-bold text-rose-700 dark:text-rose-400">
                          <span className="truncate">Debe {vencidas.length} {vencidas.length === 1 ? "cuota" : "cuotas"}:</span>
                          {l.cobra_interes && (
                            <span className="font-mono font-extrabold shrink-0">
                              {money(monthlyInterest(l) * l.meses_atrasados)}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {vencidas.map((v) => (
                            <span
                              key={v.fecha}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-surface-container-lowest/90 text-rose-700 dark:text-rose-300 border border-rose-500/30"
                              title={`Venció el ${formatDateEs(v.fecha)} (${v.dias_diferencia} días atrasada)`}
                            >
                              <span>{v.mes_nombre} ({formatDateEs(v.fecha)})</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Botones de acción minimalistas (estilo Links GitHub / Tech) */}
                <div className="pt-2.5 border-t border-surface-container-high/50 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenKardex(l.id)}
                      className="text-on-surface-variant hover:text-primary font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                      title="Ver extracto y expediente completo"
                    >
                      <span>Expediente</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrestamoAAnular(l)}
                      className="p-1.5 rounded-lg text-on-surface-variant hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer transition-colors"
                      title="Eliminar y revertir préstamo (devuelve capital a la cuenta)"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {!isPaid && (
                    <button
                      type="button"
                      onClick={() => onCobrarPrestamo(l.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all shadow-xs active:scale-95 ml-auto"
                      title="Registrar cobro de cuota o capital"
                    >
                      <ReceiptText className="w-3.5 h-3.5" />
                      <span>Cobrar</span>
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        /* VISTA 2: Lista Compacta Tech */
        <div className="space-y-2.5">
          {displayedPaginados.map((l, i) => {
            const nombre = rel(l.contactos)?.nombre ?? "—";
            const isPaid = l.estado === "pagado" || l.estado === "cancelado";
            const saldo = loanBalance(l);
            const principal = Number(l.monto_principal);
            const pagadoCap = Number(l.monto_capital_pagado);
            const pctAmortizado = principal > 0 ? Math.min(100, Math.round((pagadoCap / principal) * 100)) : 0;

            return (
              <motion.div
                key={l.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -1, transition: { duration: 0.14 } }}
                transition={{ duration: 0.2, delay: Math.min(i * 0.02, 0.2) }}
                className={`bg-surface-container-lowest border border-surface-container-high/80 rounded-xl p-3.5 sm:px-4 sm:py-3 shadow-2xs hover:shadow-xs transition-all flex flex-col md:flex-row md:items-center justify-between gap-3 overflow-hidden ${
                  isPaid ? "opacity-75" : ""
                }`}
              >
                {/* Info del deudor */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <ContactAvatar name={nombre} size={36} className="rounded-full shadow-2xs shrink-0" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-bold text-sm text-on-surface truncate">{nombre}</h4>
                      <span className="text-xs text-on-surface-variant font-medium truncate">· {l.nombre}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-on-surface-variant/80">
                      <span>Inició: {formatDateEs(l.fecha_inicio || l.created_at)}</span>
                      {l.notas && (
                        <button
                          type="button"
                          onClick={() => onVerNota("Notas del préstamo", `${nombre} · ${l.nombre}`, l.notas)}
                          className="text-primary hover:underline cursor-pointer font-medium"
                        >
                          Nota
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Barra de progreso y saldo */}
                <div className="flex-1 max-w-sm space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[11px] text-on-surface-variant font-medium">
                      {isPaid ? "Capital saldado:" : "Por cobrar:"}
                    </span>
                    <span className="font-mono font-bold text-primary">{isPaid ? money(pagadoCap) : money(saldo)}</span>
                  </div>
                  <div className="h-1.5 w-full bg-surface-container-high/60 rounded-full overflow-hidden flex">
                    <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${pctAmortizado}%` }} />
                  </div>
                  <div className="flex items-center gap-1 pt-0.5 flex-wrap">
                    {l.tipo_registro === "venta_credito" && (
                      <span className="tech-pill border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold">
                        Venta
                      </span>
                    )}
                    <span className="tech-pill font-mono">{pctAmortizado}%</span>
                    <span className="tech-pill font-mono">Orig: {money(principal)}</span>
                    {l.cobra_interes && <span className="tech-pill font-mono">{l.tasa_interes_mensual}%</span>}
                  </div>
                </div>

                {/* Vencimiento y Estado */}
                <div className="flex items-center gap-2.5 shrink-0">
                  <div className="text-right min-w-[130px] hidden sm:block">
                    <span className={`text-xs block font-semibold ${
                      l.vence_hoy ? "text-amber-600 font-bold" : l.meses_atrasados > 0 ? "text-error font-bold" : "text-on-surface"
                    }`}>
                      {l.vence_hoy
                        ? "¡Vence Hoy!"
                        : l.meses_atrasados > 0
                        ? `${l.meses_atrasados} ${l.meses_atrasados === 1 ? "cuota atrasada" : "cuotas atrasadas"} (${l.dias_atraso}d)`
                        : l.fecha_proximo_pago
                        ? formatDateEs(l.fecha_proximo_pago)
                        : "Al día"}
                    </span>
                    <span className="text-[10px] text-on-surface-variant block">
                      {l.meses_atrasados > 0 && l.periodos_sugeridos && l.periodos_sugeridos.some((p) => p.estado === "vencido") ? (
                        <span className="text-error font-semibold">
                          Debe: {l.periodos_sugeridos.filter((p) => p.estado === "vencido").map((p) => p.mes_nombre.split(" ")[0]).join(", ")}
                        </span>
                      ) : l.cobra_interes ? (
                        `${l.tasa_interes_mensual}% int.`
                      ) : (
                        "Sin interés"
                      )}
                    </span>
                  </div>

                  <EstadoPrestamoBadge estado={l.estado} />
                </div>

                {/* Acciones */}
                <div className="flex items-center gap-2 shrink-0 justify-end pt-2 md:pt-0 border-t md:border-t-0 border-surface-container-low">
                  <button
                    type="button"
                    onClick={() => onOpenKardex(l.id)}
                    className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                    title="Ver expediente del préstamo"
                  >
                    <ArrowUpRight className="w-4 h-4 text-primary" />
                    <span className="hidden lg:inline">Expediente</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPrestamoAAnular(l)}
                    className="p-1.5 rounded-lg text-on-surface-variant hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer transition-colors"
                    title="Eliminar y revertir préstamo"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>

                  {!isPaid && (
                    <button
                      type="button"
                      onClick={() => onCobrarPrestamo(l.id)}
                      className="px-3 py-1.5 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-all shadow-xs active:scale-95"
                      title="Registrar cobro"
                    >
                      <ReceiptText className="w-3.5 h-3.5" />
                      <span>Cobrar</span>
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <PaginationBar
        totalItems={displayed.length}
        page={paginaClamped}
        pageSize={porPagina}
        onPageChange={setPagina}
        onPageSizeChange={setPorPagina}
      />

      {prestamoAAnular && (() => {
        const deudorNombre = rel(prestamoAAnular.contactos)?.nombre ?? "Deudor";
        const cobrosCount = pagos.filter(
          (pg) => pg.prestamo_id === prestamoAAnular.id || rel(pg.prestamos)?.id === prestamoAAnular.id
        ).length;
        return (
          <ConfirmDialog
            isOpen={true}
            title="¿Eliminar y revertir este préstamo?"
            description={
              <div className="space-y-2.5 text-xs text-on-surface-variant">
                <div className="p-3 rounded-xl bg-surface-container-low border border-surface-container-high/70 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-on-surface block">
                      {deudorNombre} · {prestamoAAnular.nombre}
                    </span>
                    <span className="text-[11px]">
                      Inició el {formatDateEs(prestamoAAnular.fecha_inicio)}
                    </span>
                  </div>
                  <span className="font-mono font-extrabold text-sm text-rose-600 dark:text-rose-400">
                    {money(Number(prestamoAAnular.monto_principal))}
                  </span>
                </div>
                <p className="leading-relaxed">
                  Se eliminará el préstamo por completo y se devolverá el capital desembolsado (
                  <strong className="font-mono text-on-surface">
                    {money(Number(prestamoAAnular.monto_principal))}
                  </strong>
                  ) al saldo de la cuenta de origen.
                  {cobrosCount > 0
                    ? ` Además, se revertirán los ${cobrosCount} cobro(s) registrado(s) de este préstamo para dejar tus cuentas cuadradas.`
                    : ""}{" "}
                  Esta acción quedará registrada en la bitácora de auditoría.
                </p>
              </div>
            }
            useSlider={true}
            sliderLabel="Desliza para eliminar y revertir préstamo"
            submitting={isAnulandoPrestamo}
            variant="danger"
            onConfirm={handleConfirmAnularPrestamo}
            onCancel={() => !isAnulandoPrestamo && setPrestamoAAnular(null)}
          />
        );
      })()}
    </div>
  );
}

function PagosView({
  pagos,
  openModal,
  onVerRecibo,
  espacioId,
  loadData,
  setSuccessNotice,
  onVerNota,
}: {
  pagos: Pago[];
  openModal: () => void;
  onVerRecibo: (pago: Pago) => void;
  espacioId: string;
  loadData: () => Promise<void>;
  setSuccessNotice: (msg: string | null) => void;
  onVerNota: (titulo: string, subtitulo?: string, texto?: string | null) => void;
}) {
  const [busqueda, setBusqueda] = useState("");
  const [filtroTiempo, setFiltroTiempo] = useState<"todos" | "este_mes" | "puntuales" | "atrasados">("todos");
  const [pagoAAnular, setPagoAAnular] = useState<Pago | null>(null);
  const [isAnulando, setIsAnulando] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "compact">(() => {
    if (typeof window === "undefined") return "grid";
    try {
      return (localStorage.getItem("finpal_pagos_view") as "grid" | "compact") || "grid";
    } catch {
      return "grid";
    }
  });

  const [pagina, setPagina] = useState(1);
  const [porPagina, setPorPagina] = useState(9);

  const pagosFiltrados = useMemo(() => {
    const thisMonthPrefix = new Date().toISOString().slice(0, 7);
    return pagos.filter((p) => {
      if (filtroTiempo === "este_mes" && !p.recibido_en.startsWith(thisMonthPrefix)) return false;
      if (filtroTiempo === "puntuales" && p.fecha_esperada && p.recibido_en > p.fecha_esperada) return false;
      if (filtroTiempo === "atrasados" && (!p.fecha_esperada || p.recibido_en <= p.fecha_esperada)) return false;

      if (busqueda.trim()) {
        const q = busqueda.toLowerCase().trim();
        const prestamo = rel(p.prestamos);
        const contactoNombre = (rel(prestamo?.contactos)?.nombre ?? "").toLowerCase();
        const prestamoNombre = (prestamo?.nombre ?? "").toLowerCase();
        const cuentaNombre = (rel(p.cuentas_dinero)?.nombre ?? "").toLowerCase();
        const montoStr = String(p.monto_total);
        if (
          !contactoNombre.includes(q) &&
          !prestamoNombre.includes(q) &&
          !cuentaNombre.includes(q) &&
          !montoStr.includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [pagos, filtroTiempo, busqueda]);

  const totalPaginas = Math.max(1, Math.ceil(pagosFiltrados.length / porPagina));
  const paginaClamped = Math.min(pagina, totalPaginas);
  const pagosPaginados = useMemo(
    () => pagosFiltrados.slice((paginaClamped - 1) * porPagina, paginaClamped * porPagina),
    [pagosFiltrados, paginaClamped, porPagina]
  );

  const handleConfirmAnular = async () => {
    if (!pagoAAnular || !espacioId) return;
    setIsAnulando(true);
    try {
      const res = await anularPago(pagoAAnular.id, espacioId);
      if ("error" in res && res.error) {
        setSuccessNotice(res.error);
      } else if ("success" in res && res.success) {
        setSuccessNotice(res.message);
        await loadData();
      }
    } finally {
      setIsAnulando(false);
      setPagoAAnular(null);
    }
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-surface-container-high/60"
      >
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-on-surface">Cobros recibidos</h1>
          <p className="text-xs text-on-surface-variant mt-0.5">Comprobantes digitales de pago, historial de cuotas y reversión segura.</p>
        </div>
        <button className="w-full sm:w-auto h-9 px-3.5 rounded-xl bg-primary text-on-primary text-xs font-semibold shadow-xs hover:bg-primary-container inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap" onClick={openModal}>
          <Plus className="w-4 h-4 shrink-0" /><span>Registrar cobro</span>
        </button>
      </motion.div>

      {/* Barra de Búsqueda, Filtros y Conmutador de Vista */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 bg-surface-container-low p-1 rounded-xl">
          {[
            { id: "todos", label: `Todos (${pagos.length})` },
            { id: "este_mes", label: "Este mes" },
            { id: "puntuales", label: "Puntuales" },
            { id: "atrasados", label: "Con retraso" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFiltroTiempo(f.id as typeof filtroTiempo)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                filtroTiempo === f.id
                  ? "bg-primary text-on-primary shadow-xs"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por deudor, préstamo o cuenta..."
              className="w-full h-9 pl-9 pr-8 rounded-xl bg-surface-container-lowest border border-surface-container-high/80 text-xs text-on-surface focus:outline-none focus:border-primary"
            />
            {busqueda && (
              <button
                type="button"
                onClick={() => setBusqueda("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Conmutador de visualización */}
          <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => {
                setViewMode("grid");
                try { localStorage.setItem("finpal_pagos_view", "grid"); } catch {}
              }}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === "grid"
                  ? "bg-surface-container-lowest text-primary shadow-2xs"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
              title="Vista de cuadrícula de recibos"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode("compact");
                try { localStorage.setItem("finpal_pagos_view", "compact"); } catch {}
              }}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === "compact"
                  ? "bg-surface-container-lowest text-primary shadow-2xs"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
              title="Vista en lista compacta"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Lista vacía */}
      {pagosFiltrados.length === 0 ? (
        <div className="bg-surface-container-lowest border border-surface-container-high/70 rounded-2xl p-8 sm:p-12 text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant">
            <ReceiptText className="w-6 h-6 text-primary" />
          </div>
          <h3 className="text-sm font-bold text-on-surface">
            {pagos.length === 0 ? "Sin cobros registrados aún" : "No se encontraron cobros"}
          </h3>
          <p className="text-xs text-on-surface-variant max-w-sm mx-auto">
            {pagos.length === 0
              ? "Cada vez que cobres una cuota o abono a capital, se generará un recibo digital aquí."
              : "Intenta ajustar el filtro de tiempo o el término de búsqueda."}
          </p>
        </div>
      ) : viewMode === "grid" ? (
        /* VISTA 1: Cuadrícula de Cobros Tech Minimalista */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {pagosPaginados.map((p, i) => {
            const prestamo = rel(p.prestamos);
            const contacto = rel(prestamo?.contactos);
            const isLate = p.fecha_esperada && p.recibido_en > p.fecha_esperada;
            const isEarly = p.fecha_esperada && p.recibido_en < p.fecha_esperada;

            return (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -2, transition: { duration: 0.16 } }}
                transition={{ duration: 0.22, delay: Math.min(i * 0.03, 0.25) }}
                className={`bg-surface-container-lowest bg-gradient-to-br border border-surface-container-high/80 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-3.5 group ${
                  p.metodo_pago === "Registro histórico"
                    ? "from-amber-500/[0.07] via-amber-500/[0.01] to-transparent hover:border-amber-500/40"
                    : isLate
                    ? "from-rose-500/[0.08] via-rose-500/[0.02] to-transparent hover:border-rose-500/40"
                    : isEarly
                    ? "from-blue-500/[0.07] via-blue-500/[0.01] to-transparent hover:border-blue-500/40"
                    : "from-emerald-500/[0.07] via-emerald-500/[0.01] to-transparent hover:border-emerald-500/40"
                }`}
              >
                {/* Cabecera del Cobro */}
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ContactAvatar name={contacto?.nombre ?? "—"} size={40} className="rounded-full shadow-2xs shrink-0" />
                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-on-surface truncate group-hover:text-primary transition-colors">
                        {contacto?.nombre ?? "—"}
                      </h4>
                      <p className="text-xs text-on-surface-variant truncate font-medium">
                        {prestamo?.nombre ?? "—"}
                      </p>
                    </div>
                  </div>

                  {/* Estado de puntualidad con punto estilo Safari */}
                  <div className="shrink-0">
                    {p.metodo_pago === "Registro histórico" ? (
                      <span className="badge-blue px-2 py-0.5 rounded-md text-[11px] font-semibold inline-flex items-center gap-1.5 bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                        Previo a FinPal
                      </span>
                    ) : isLate ? (
                      <span className="badge-atrasado px-2 py-0.5 rounded-md text-[11px] font-semibold inline-flex items-center gap-1.5">
                        <span className="safari-dot-red" />
                        Con retraso
                      </span>
                    ) : isEarly ? (
                      <span className="badge-blue px-2 py-0.5 rounded-md text-[11px] font-semibold inline-flex items-center gap-1.5">
                        <span className="safari-dot-blue" />
                        Anticipado
                      </span>
                    ) : (
                      <span className="badge-al-dia px-2 py-0.5 rounded-md text-[11px] font-semibold inline-flex items-center gap-1.5">
                        <span className="safari-dot-green" />
                        En fecha
                      </span>
                    )}
                  </div>
                </div>

                {/* Monto Total Cobrado */}
                <div className="space-y-3 py-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs text-on-surface-variant font-medium">
                      Monto cobrado
                    </span>
                    <span className="font-heading text-xl font-extrabold text-primary tabular-nums">
                      {money(Number(p.monto_total))}
                    </span>
                  </div>

                  {/* Mini-grilla 2×2 clave-valor (sin globos) */}
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                    <div className="min-w-0">
                      <span className="block text-[11px] text-outline">Capital</span>
                      <span className="font-medium text-on-surface tabular-nums block truncate">
                        {money(Number(p.monto_principal))}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] text-outline">Interés</span>
                      <span className={`font-medium tabular-nums block truncate ${
                        Number(p.monto_interes) > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-on-surface-variant"
                      }`}>
                        {Number(p.monto_interes) > 0 ? `+${money(Number(p.monto_interes))}` : "—"}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] text-outline">Cuenta</span>
                      <span className="font-medium text-on-surface block truncate">
                        {rel(p.cuentas_dinero)?.nombre ?? "—"}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] text-outline">Fecha</span>
                      <span className="font-medium text-on-surface tabular-nums block truncate">
                        {formatDateEs(p.recibido_en)}
                      </span>
                    </div>
                  </div>

                  {p.notas && (
                    <button
                      type="button"
                      onClick={() => onVerNota("Notas del cobro", `${contacto?.nombre ?? "—"} · ${formatDateEs(p.recibido_en)}`, p.notas)}
                      className="inline-flex items-center gap-1.5 text-[11px] text-on-surface-variant hover:text-primary transition-colors cursor-pointer max-w-full"
                      title="Ver nota completa"
                    >
                      <FileText className="w-3 h-3 text-primary shrink-0" />
                      <span className="truncate">{p.notas}</span>
                    </button>
                  )}
                </div>

                {/* Acciones Rápidas Minimalistas */}
                <div className="pt-2.5 border-t border-surface-container-high/50 flex items-center justify-between gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => onVerRecibo(p)}
                    className="text-on-surface-variant hover:text-primary font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                    title="Ver comprobante digital de cobro"
                  >
                    <span>Recibo digital</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setPagoAAnular(p)}
                    className="p-1 rounded-lg text-on-surface-variant hover:text-rose-600 hover:bg-surface-container transition-colors cursor-pointer"
                    title="Anular y revertir cobro"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        /* VISTA 2: Lista Compacta Tech */
        <div className="space-y-2.5">
          {pagosPaginados.map((p, i) => {
            const prestamo = rel(p.prestamos);
            const contacto = rel(prestamo?.contactos);
            const isLate = p.fecha_esperada && p.recibido_en > p.fecha_esperada;
            const isEarly = p.fecha_esperada && p.recibido_en < p.fecha_esperada;

            return (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -1, transition: { duration: 0.14 } }}
                transition={{ duration: 0.2, delay: Math.min(i * 0.02, 0.2) }}
                className="bg-surface-container-lowest border border-surface-container-high/80 rounded-xl p-3 sm:px-4 sm:py-3 shadow-2xs hover:shadow-xs transition-all flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                {/* Deudor y préstamo */}
                <div className="flex items-center gap-3 min-w-[200px]">
                  <ContactAvatar name={contacto?.nombre ?? "—"} size={36} className="rounded-full shadow-2xs shrink-0" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-bold text-sm text-on-surface truncate">{contacto?.nombre ?? "—"}</h4>
                      <span className="text-xs text-on-surface-variant font-medium truncate">· {prestamo?.nombre ?? "—"}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-on-surface-variant font-mono">
                      <span>{formatDateEs(p.recibido_en)}</span>
                      <span>·</span>
                      <span>{rel(p.cuentas_dinero)?.nombre ?? "—"}</span>
                    </div>
                  </div>
                </div>

                {/* Desglose tech-pills */}
                <div className="flex flex-wrap items-center gap-1.5 flex-1 md:justify-center">
                  <span className="tech-pill font-mono">Cap: {money(Number(p.monto_principal))}</span>
                  {Number(p.monto_interes) > 0 && (
                    <span className="tech-pill font-mono text-emerald-600 dark:text-emerald-400">
                      Int: {money(Number(p.monto_interes))}
                    </span>
                  )}
                </div>

                {/* Monto y Estado */}
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <span className="font-mono text-sm font-bold text-primary block">
                      {money(Number(p.monto_total))}
                    </span>
                    <span className="text-[10px] text-on-surface-variant uppercase tracking-wider block">
                      {p.fecha_esperada ? formatMonthYear(p.fecha_esperada) : "Cobrado"}
                    </span>
                  </div>

                  <div className="shrink-0">
                    {p.metodo_pago === "Registro histórico" ? (
                      <span className="badge-blue px-2 py-0.5 rounded-md text-[11px] font-semibold inline-flex items-center gap-1.5 bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                        Previo a FinPal
                      </span>
                    ) : isLate ? (
                      <span className="badge-atrasado px-2 py-0.5 rounded-md text-[11px] font-semibold inline-flex items-center gap-1.5">
                        <span className="safari-dot-red" />
                        Retraso
                      </span>
                    ) : isEarly ? (
                      <span className="badge-blue px-2 py-0.5 rounded-md text-[11px] font-semibold inline-flex items-center gap-1.5">
                        <span className="safari-dot-blue" />
                        Anticipado
                      </span>
                    ) : (
                      <span className="badge-al-dia px-2 py-0.5 rounded-md text-[11px] font-semibold inline-flex items-center gap-1.5">
                        <span className="safari-dot-green" />
                        En fecha
                      </span>
                    )}
                  </div>

                  {/* Acciones */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onVerRecibo(p)}
                      className="p-1.5 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors cursor-pointer"
                      title="Ver comprobante de cobro"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPagoAAnular(p)}
                      className="p-1.5 rounded-lg text-on-surface-variant hover:text-rose-600 hover:bg-surface-container transition-colors cursor-pointer"
                      title="Anular cobro"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <PaginationBar
        totalItems={pagosFiltrados.length}
        page={paginaClamped}
        pageSize={porPagina}
        onPageChange={setPagina}
        onPageSizeChange={setPorPagina}
      />

      {pagoAAnular && (
        <ConfirmDialog
          isOpen={true}
          title="¿Deshacer y revertir este cobro?"
          description={
            <div className="space-y-2.5 text-xs text-on-surface-variant">
              <div className="p-3 rounded-xl bg-surface-container-low border border-surface-container-high/70 flex items-center justify-between">
                <div>
                  <span className="font-bold text-on-surface block">
                    {rel(rel(pagoAAnular.prestamos)?.contactos)?.nombre ?? "Deudor"} · {rel(pagoAAnular.prestamos)?.nombre ?? "Préstamo"}
                  </span>
                  <span className="text-[11px]">{formatDateEs(pagoAAnular.recibido_en)}</span>
                </div>
                <span className="font-mono font-extrabold text-sm text-rose-600 dark:text-rose-400">
                  {money(Number(pagoAAnular.monto_total))}
                </span>
              </div>
              <p className="leading-relaxed">
                Se revertirá este cobro por completo: se descontará el interés registrado por error, se restaurará el saldo pendiente del préstamo y se restará el monto cobrado de la cuenta de dinero. Quedará registrado en la auditoría.
              </p>
            </div>
          }
          useSlider={true}
          sliderLabel="Desliza para revertir el cobro"
          submitting={isAnulando}
          variant="danger"
          onConfirm={handleConfirmAnular}
          onCancel={() => !isAnulando && setPagoAAnular(null)}
        />
      )}
    </div>
  );
}

interface AccountTheme {
  id: string;
  name: string;
  description: string;
  dot: string;
  cardCls: string;
  badgeCls: string;
  glowCls: string;
  iconCls: string;
}

const ACCOUNT_CARD_THEMES: AccountTheme[] = [
  {
    id: "emerald",
    name: "Esmeralda FinPal",
    description: "Identidad insignia de FinPal con liquidez activa",
    dot: "#10b981",
    cardCls: "border-surface-container-high/80 hover:border-emerald-500/50",
    badgeCls: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
    glowCls: "",
    iconCls: "bg-emerald-500/10 border-emerald-500/25 text-emerald-600 dark:text-emerald-400",
  },
  {
    id: "ocean",
    name: "Azul Océano",
    description: "Solidez bancaria y tesorería institucional",
    dot: "#3b82f6",
    cardCls: "border-surface-container-high/80 hover:border-blue-500/50",
    badgeCls: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/25",
    glowCls: "",
    iconCls: "bg-blue-500/10 border-blue-500/25 text-blue-600 dark:text-blue-400",
  },
  {
    id: "amber",
    name: "Ámbar Safari",
    description: "Fondos de emergencia y ahorro líquido",
    dot: "#f59e0b",
    cardCls: "border-surface-container-high/80 hover:border-amber-500/50",
    badgeCls: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25",
    glowCls: "",
    iconCls: "bg-amber-500/10 border-amber-500/25 text-amber-600 dark:text-amber-400",
  },
  {
    id: "rose",
    name: "Coral Carmesí",
    description: "Billeteras QR y consumo de flujo activo",
    dot: "#ef4444",
    cardCls: "border-surface-container-high/80 hover:border-rose-500/50",
    badgeCls: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25",
    glowCls: "",
    iconCls: "bg-rose-500/10 border-rose-500/25 text-rose-600 dark:text-rose-400",
  },
  {
    id: "violet",
    name: "Violeta Cyber",
    description: "Fondos de inversión y reservas patrimoniales",
    dot: "#8b5cf6",
    cardCls: "border-surface-container-high/80 hover:border-violet-500/50",
    badgeCls: "bg-violet-500/10 text-violet-700 dark:text-violet-400 border-violet-500/25",
    glowCls: "",
    iconCls: "bg-violet-500/10 border-violet-500/25 text-violet-700 dark:text-violet-400",
  },
  {
    id: "obsidian",
    name: "Carbono Obsidian",
    description: "Acabado titanio grafito de alta precisión",
    dot: "#64748b",
    cardCls: "border-surface-container-high/80 hover:border-slate-500/50",
    badgeCls: "bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/20",
    glowCls: "",
    iconCls: "bg-slate-500/10 border-slate-500/20 text-slate-700 dark:text-slate-300",
  },
  {
    id: "turquoise",
    name: "Menta Fintech",
    description: "Cajas chicas y operaciones operativas diarias",
    dot: "#14b8a6",
    cardCls: "border-surface-container-high/80 hover:border-teal-500/50",
    badgeCls: "bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/25",
    glowCls: "",
    iconCls: "bg-teal-500/10 border-teal-500/25 text-teal-700 dark:text-teal-300",
  },
];

const TIPO_CONFIG: Record<string, { label: string; icon: typeof Wallet; desc: string }> = {
  efectivo: { label: "Efectivo", icon: Wallet, desc: "Caja física" },
  banco: { label: "Banco", icon: Landmark, desc: "Cuenta bancaria" },
  billetera_movil: { label: "Billetera QR", icon: QrCode, desc: "Billetera digital" },
  ahorro: { label: "Ahorros", icon: PiggyBank, desc: "Cuenta de ahorro" },
  otra: { label: "Cuenta", icon: CreditCard, desc: "Otra cuenta" },
};

function AccountCardItem({
  c,
  index,
  tipoLabel,
  themeId,
  onEdit,
  onDelete,
  onOpenDetails,
  isArchived = false,
  onReactivate,
}: {
  c: Cuenta;
  index: number;
  tipoLabel: string;
  themeId: string;
  onEdit?: (cuenta: Cuenta) => void;
  onDelete?: (cuenta: Cuenta) => void;
  onOpenDetails?: (cuenta: Cuenta) => void;
  isArchived?: boolean;
  onReactivate?: (cuenta: Cuenta) => void;
}) {
  const normalizedId = themeId === "blue" ? "ocean" : themeId === "charcoal" ? "obsidian" : themeId;
  const currentTheme =
    ACCOUNT_CARD_THEMES.find((t) => t.id === normalizedId) ??
    ACCOUNT_CARD_THEMES[index % ACCOUNT_CARD_THEMES.length];
  const TipoIcon = TIPO_CONFIG[c.tipo]?.icon ?? Landmark;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2, transition: { duration: 0.16 } }}
      transition={{ duration: 0.22, delay: Math.min(index * 0.03, 0.25) }}
      onClick={() => onOpenDetails?.(c)}
      style={
        !isArchived
          ? {
              backgroundImage: `linear-gradient(135deg, ${currentTheme.dot}14 0%, ${currentTheme.dot}05 42%, transparent 100%)`,
            }
          : undefined
      }
      className={`group bg-surface-container-lowest border rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-3.5 cursor-pointer select-text ${
        isArchived ? "opacity-75 border-dashed border-surface-container-high/80" : currentTheme.cardCls
      }`}
    >
      {/* Superior: Ícono Squircle + Nombre + Moneda */}
      <div>
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border transition-all duration-200 shadow-2xs ${
                isArchived
                  ? "bg-surface-container text-outline border-outline/20"
                  : currentTheme.iconCls
              }`}
            >
              <TipoIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-heading text-sm sm:text-base font-bold text-on-surface truncate group-hover:text-primary transition-colors">
                {c.nombre}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="tech-pill font-mono font-bold">
              {c.codigo_moneda}
            </span>
            {/* Acciones flotantes al hover */}
            {!isArchived && (
              <div
                className="flex items-center gap-0.5 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                onClick={(e) => e.stopPropagation()}
              >
                {onEdit && (
                  <button
                    type="button"
                    onClick={() => onEdit(c)}
                    className="p-1 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
                    title="Editar cuenta"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    onClick={() => onDelete(c)}
                    className="p-1 rounded-lg text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    title="Eliminar o archivar"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Saldo Principal - Limpio y prominente */}
        <div className="mt-3">
          <span className="text-[10px] text-on-surface-variant font-semibold uppercase tracking-wider block mb-0.5">
            Saldo Disponible
          </span>
          <p className="font-mono text-2xl font-extrabold text-on-surface tracking-tight">
            {money(c.saldo)}
          </p>
        </div>

        {/* Micro-píldoras monocromáticas estilo Tech Stack */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2">
          <span className="tech-pill">
            {isArchived ? "Archivada" : tipoLabel}
          </span>
          {c.saldo_inicial > 0 && (
            <span className="tech-pill font-mono">
              Inicial: {money(c.saldo_inicial)}
            </span>
          )}
        </div>
      </div>

      {/* Pie de tarjeta: enlace Detalles minimalista */}
      <div className="pt-2.5 border-t border-surface-container-high/50 flex items-center justify-between text-xs">
        <span className="text-[10px] text-on-surface-variant uppercase tracking-wider font-semibold">
          {isArchived ? "Inactiva" : "Cuenta activa"}
        </span>

        {isArchived && onReactivate ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onReactivate(c);
            }}
            className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reactivar</span>
          </button>
        ) : (
          <span className="text-on-surface-variant hover:text-primary font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors">
            <span>Detalles</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        )}
      </div>
    </motion.div>
  );
}

// ─── Modal para Ver Detalle Minimalista de Cuenta ───────────────────────────

function ModalDetalleCuenta({
  cuenta,
  tipoLabel,
  theme,
  onClose,
  onEdit,
  onDelete,
  onOpenMovement,
}: {
  cuenta: Cuenta;
  tipoLabel: string;
  theme: AccountTheme;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onOpenMovement: () => void;
}) {
  const TipoIcon = TIPO_CONFIG[cuenta.tipo]?.icon ?? Landmark;
  const variacion = (Number(cuenta.saldo) || 0) - (Number(cuenta.saldo_inicial) || 0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 select-none"
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={`Detalles de ${cuenta.nombre}`}
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.98 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="bg-surface-container-lowest border-t sm:border border-surface-container-high/80 rounded-t-3xl sm:rounded-2xl max-w-md w-full shadow-2xl overflow-hidden select-text"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-[3px] w-full" style={{ backgroundColor: theme.dot }} />

        <div className="flex justify-center sm:hidden pt-2.5 -mb-1" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-outline-variant/60" />
        </div>

        {/* Encabezado */}
        <div className="px-5 pt-4 pb-3.5 border-b border-surface-container-high/60 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${theme.iconCls}`}>
              <TipoIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-heading text-base sm:text-lg font-bold text-on-surface truncate leading-tight">
                {cuenta.nombre}
              </h2>
              <p className="text-xs text-on-surface-variant mt-0.5 truncate">
                {tipoLabel} · {cuenta.codigo_moneda}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer shrink-0"
            aria-label="Cerrar detalles"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Cuerpo */}
        <div className="px-5 py-5 space-y-5">
          {/* Saldo editorial */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant">
              Saldo disponible
            </p>
            <p className="font-heading text-3xl sm:text-[2rem] font-extrabold text-on-surface tracking-tight tabular-nums mt-1">
              {money(cuenta.saldo)}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-on-surface-variant">
                <span
                  className={
                    cuenta.es_activa
                      ? "safari-dot-green"
                      : "w-1.5 h-1.5 rounded-full bg-outline/60 inline-block"
                  }
                />
                <span>{cuenta.es_activa ? "Activa" : "Archivada"}</span>
              </span>
              {variacion !== 0 && (
                <span
                  className={`font-mono text-[11px] font-semibold tabular-nums ${
                    variacion > 0
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {variacion > 0 ? "+" : "-"}
                  {money(Math.abs(variacion))} desde inicio
                </span>
              )}
            </div>
          </div>

          {/* Metadatos compactos */}
          <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-surface-container-low/55 border border-surface-container-high/50">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-on-surface-variant">Saldo inicial</p>
              <p className="font-mono text-xs font-bold text-on-surface tabular-nums mt-0.5 truncate">
                {money(cuenta.saldo_inicial)}
              </p>
            </div>
            <div className="min-w-0 pl-3 border-l border-surface-container-high/60">
              <p className="text-[11px] font-medium text-on-surface-variant">Apertura</p>
              <p className="font-mono text-xs font-semibold text-on-surface mt-0.5 truncate">
                {cuenta.created_at ? formatDateEs(cuenta.created_at) : "—"}
              </p>
            </div>
          </div>
        </div>

        {/* Barra de acciones */}
        <div className="px-5 py-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] sm:pb-3.5 bg-surface-container-low/40 border-t border-surface-container-high/60 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit();
              }}
              className="flex-1 sm:flex-initial h-9 px-3 rounded-xl text-xs font-semibold border border-surface-container-high/80 bg-surface-container-lowest hover:bg-surface-container text-on-surface inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Pencil className="w-3.5 h-3.5 shrink-0" />
              <span>Editar</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onDelete();
              }}
              className="flex-1 sm:flex-initial h-9 px-3 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5 shrink-0" />
              <span>{cuenta.saldo > 0 ? "Archivar" : "Eliminar"}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenMovement();
            }}
            className="h-9 px-4 rounded-xl text-xs font-semibold bg-primary text-on-primary hover:bg-primary-container shadow-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Nuevo movimiento</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Modal para Editar Cuenta con Auditoría ─────────────────────────────────

function ModalEditarCuenta({
  cuenta,
  espacioId,
  onClose,
  onSuccess,
}: {
  cuenta: Cuenta;
  espacioId: string;
  onClose: () => void;
  onSuccess: () => Promise<void>;
}) {
  const [tab, setTab] = useState<"editar" | "historial">("editar");
  const [nombre, setNombre] = useState(cuenta.nombre);
  const [tipo, setTipo] = useState(cuenta.tipo);
  const [motivo, setMotivo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [historial, setHistorial] = useState<Array<{
    id: string;
    campo_modificado: string;
    valor_anterior: string | null;
    valor_nuevo: string | null;
    motivo: string | null;
    created_at: string;
  }>>([]);
  const [cargandoHistorial, setCargandoHistorial] = useState(false);

  useEffect(() => {
    if (tab === "historial") {
      let cancel = false;
      getAuditoriaEntidad(espacioId, "cuentas_dinero", cuenta.id)
        .then((data) => {
          if (!cancel) {
            setHistorial(data as unknown as typeof historial);
            setCargandoHistorial(false);
          }
        })
        .catch(() => {
          if (!cancel) setCargandoHistorial(false);
        });
      return () => {
        cancel = true;
      };
    }
  }, [tab, espacioId, cuenta.id]);

  const handleConfirmEdit = async () => {
    if (!nombre.trim()) {
      setError("El nombre de la cuenta no puede estar vacío.");
      return false;
    }
    setSubmitting(true);
    setError(null);
    const fd = new FormData();
    fd.append("nombre", nombre.trim());
    fd.append("tipo", tipo);
    if (motivo.trim()) fd.append("motivo", motivo.trim());

    const result = await actualizarCuenta(cuenta.id, espacioId, fd);
    setSubmitting(false);

    if (result.error) {
      const errs = result.error as Record<string, string[]>;
      setError(errs._global?.[0] ?? Object.values(errs).flat()[0] ?? "Error al actualizar la cuenta");
      return false;
    }

    await onSuccess();
    onClose();
    return true;
  };

  const isDirty = nombre !== cuenta.nombre || tipo !== cuenta.tipo || motivo.trim().length > 0;
  const [shake, setShake] = useState(false);
  const [showProtectedNotice, setShowProtectedNotice] = useState(false);
  const pointerDownOnBackdrop = useRef(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerDownOnBackdrop.current = e.target === e.currentTarget;
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!pointerDownOnBackdrop.current || e.target !== e.currentTarget) {
      return;
    }
    pointerDownOnBackdrop.current = false;

    if (isDirty) {
      setShake(true);
      setShowProtectedNotice(true);
      setTimeout(() => setShake(false), 350);
      setTimeout(() => setShowProtectedNotice(false), 2200);
      return;
    }

    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 select-none"
      onPointerDown={handlePointerDown}
      onClick={handleBackdropClick}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 14 }}
        transition={{ type: "spring", damping: 25, stiffness: 350 }}
        className={`bg-surface-container-lowest border border-surface-container-high/80 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] flex flex-col relative select-text ${
          shake ? "animate-modal-shake" : ""
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Aviso flotante de protección de edición */}
        {showProtectedNotice && (
          <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-20 bg-surface-container-highest/95 backdrop-blur-md text-primary text-[11px] font-semibold px-3 py-1 rounded-full shadow-lg border border-primary/30 flex items-center gap-1.5 pointer-events-none whitespace-nowrap animate-fade-in">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Edición en curso · Usa la ✕ o Cancelar para salir</span>
          </div>
        )}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-surface-container-low">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Pencil className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-heading text-lg font-bold text-on-surface">Editar Cuenta</h2>
              <p className="text-xs text-on-surface-variant">Cambia el nombre o tipo de cuenta sin afectar tus números.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs de edición y auditoría */}
        <div className="flex items-center gap-1 p-1 bg-surface-container-low rounded-xl">
          <button
            type="button"
            onClick={() => setTab("editar")}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              tab === "editar" ? "bg-surface-container-lowest text-on-surface shadow-xs" : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Editar datos
          </button>
          <button
            type="button"
            onClick={() => { setCargandoHistorial(true); setTab("historial"); }}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              tab === "historial" ? "bg-surface-container-lowest text-on-surface shadow-xs" : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Historial de cambios</span>
          </button>
        </div>

        {tab === "editar" ? (
          <div className="space-y-4 overflow-y-auto pr-1">
            <div className="p-3 rounded-xl bg-surface-container-low/50 border border-surface-container-high/60 text-xs text-on-surface-variant space-y-1">
              <p className="font-semibold text-on-surface flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                Tus movimientos siguen intactos
              </p>
              <p>
                Cambiar el nombre o tipo de cuenta no modifica tus saldos ni tus movimientos pasados. Todo tu historial queda a salvo.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">Nombre de la cuenta *</label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl bg-surface-container-lowest border border-surface-container-high/80 text-sm text-on-surface focus:outline-none focus:border-primary"
                placeholder="Ej. Banco Nacional de Bolivia"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">Tipo de cuenta *</label>
              <select
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                className="w-full h-10 pl-3.5 pr-10 rounded-xl bg-surface-container-lowest border border-surface-container-high/80 text-sm text-on-surface focus:outline-none focus:border-primary cursor-pointer"
              >
                <option value="efectivo">Efectivo</option>
                <option value="banco">Cuenta bancaria</option>
                <option value="billetera_movil">Billetera móvil</option>
                <option value="ahorro">Cuenta de ahorro</option>
                <option value="otra">Otra</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">¿Por qué haces este cambio? (opcional, para recordarlo después)</label>
              <input
                type="text"
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl bg-surface-container-lowest border border-surface-container-high/80 text-sm text-on-surface focus:outline-none focus:border-primary"
                placeholder="Ej. Corregí error tipográfico en el nombre"
              />
            </div>

            {error && (
              <p className="text-xs text-error flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {error}
              </p>
            )}

            <div className="pt-2">
              <SlideToConfirm
                submitting={submitting}
                label="Desliza para guardar cambios"
                resetTrigger={cuenta.id}
                onConfirm={handleConfirmEdit}
              />
            </div>
          </div>
        ) : (
          <div className="overflow-y-auto pr-1 flex-1 max-h-[50vh] space-y-2.5">
            {cargandoHistorial ? (
              <div className="py-8 text-center text-xs text-on-surface-variant flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                <span>Cargando auditoría...</span>
              </div>
            ) : historial.length === 0 ? (
              <div className="py-8 text-center text-xs text-on-surface-variant space-y-1">
                <Clock className="w-8 h-8 mx-auto text-on-surface-variant/40" />
                <p className="font-semibold text-on-surface">Sin modificaciones registradas</p>
                <p>Todos los cambios futuros de nombre o categoría quedarán auditados aquí con fecha y hora.</p>
              </div>
            ) : (
              historial.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-surface-container-low/60 border border-surface-container-high/50 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[11px] text-on-surface-variant">
                    <span className="font-semibold uppercase tracking-wider text-primary">Campo: {item.campo_modificado}</span>
                    <span>{formatDateEs(item.created_at)}</span>
                  </div>
                  <div className="text-on-surface">
                    <span className="line-through text-on-surface-variant opacity-75">{item.valor_anterior || "(vacío)"}</span>
                    <span className="mx-2 text-primary font-bold">→</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">{item.valor_nuevo}</span>
                  </div>
                  {item.motivo && (
                    <p className="text-[11px] text-on-surface-variant italic pt-1 border-t border-surface-container-low">
                      Motivo: {item.motivo}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

function ModalPersonalizarColores({
  cuentas,
  selectedAccountId,
  onSelectAccount,
  themeMap,
  onSelectTheme,
  onClose,
}: {
  cuentas: Cuenta[];
  selectedAccountId: string;
  onSelectAccount: (id: string) => void;
  themeMap: Record<string, string>;
  onSelectTheme: (cuentaId: string, themeId: string) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const resolveThemeId = (account: Cuenta, index: number) => {
    const raw = themeMap[account.id];
    if (raw === "blue") return "ocean";
    if (raw === "charcoal") return "obsidian";
    return raw ?? ACCOUNT_CARD_THEMES[index % ACCOUNT_CARD_THEMES.length].id;
  };

  const currentIndex = Math.max(
    0,
    cuentas.findIndex((c) => c.id === selectedAccountId)
  );
  const currentAccount = cuentas[currentIndex] ?? cuentas[0];
  const activeThemeId = currentAccount
    ? resolveThemeId(currentAccount, currentIndex)
    : ACCOUNT_CARD_THEMES[0].id;
  const activeTheme =
    ACCOUNT_CARD_THEMES.find((t) => t.id === activeThemeId) ?? ACCOUNT_CARD_THEMES[0];
  const TipoIcon = currentAccount
    ? TIPO_CONFIG[currentAccount.tipo]?.icon ?? Landmark
    : Landmark;
  const tipoLabel = currentAccount
    ? TIPO_CONFIG[currentAccount.tipo]?.label ?? currentAccount.tipo
    : "";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 select-none"
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Estilo de tarjetas"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.98 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="bg-surface-container-lowest border-t sm:border border-surface-container-high/80 rounded-t-3xl sm:rounded-2xl max-w-md w-full shadow-2xl overflow-hidden select-text"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-[3px] w-full transition-colors duration-200" style={{ backgroundColor: activeTheme.dot }} />

        <div className="flex justify-center sm:hidden pt-2.5 -mb-1" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-outline-variant/60" />
        </div>

        {/* Encabezado */}
        <div className="px-5 pt-4 pb-3.5 border-b border-surface-container-high/60 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-heading text-base sm:text-lg font-bold text-on-surface leading-tight">
              Estilo de tarjetas
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Asigna un acento visual a cada cuenta para distinguirlas al instante.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar selector de estilo"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Cuerpo */}
        <div className="px-5 py-4 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Selector de cuenta */}
          {cuentas.length > 1 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {cuentas.map((c, idx) => {
                const isSelected = currentAccount?.id === c.id;
                const cThemeId = resolveThemeId(c, idx);
                const cDot =
                  ACCOUNT_CARD_THEMES.find((t) => t.id === cThemeId)?.dot ??
                  ACCOUNT_CARD_THEMES[0].dot;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onSelectAccount(c.id)}
                    className={`h-8 px-3 rounded-xl text-xs font-semibold border inline-flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      isSelected
                        ? "border-primary/45 bg-primary/8 text-on-surface shadow-2xs"
                        : "border-surface-container-high/70 bg-surface-container-low/50 hover:bg-surface-container-low text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: cDot }}
                    />
                    <span>{c.nombre}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Vista previa fiel a la tarjeta real */}
          {currentAccount && (
            <div className="rounded-2xl border border-surface-container-high/80 bg-surface-container-low/35 overflow-hidden">
              <div
                className="h-[3px] w-full transition-colors duration-200"
                style={{ backgroundColor: activeTheme.dot }}
              />
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${activeTheme.iconCls}`}
                    >
                      <TipoIcon className="w-4 h-4" />
                    </div>
                    <p className="font-heading text-sm font-bold text-on-surface truncate tracking-tight">
                      {currentAccount.nombre}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md bg-surface-container text-on-surface-variant shrink-0">
                    {currentAccount.codigo_moneda}
                  </span>
                </div>

                <div className="mt-3.5">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant block">
                    Saldo disponible
                  </span>
                  <p className="font-mono text-2xl font-extrabold text-on-surface tracking-tight tabular-nums mt-0.5">
                    {money(currentAccount.saldo)}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-surface-container-high/50 flex items-center justify-between text-[11px]">
                  <span className="text-on-surface-variant font-medium">{tipoLabel}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-on-surface-variant">
                    <span>Detalles</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Paleta compacta */}
          <div className="space-y-2">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-on-surface-variant">
              Color de acento
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ACCOUNT_CARD_THEMES.map((t) => {
                const isSelected = activeThemeId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => currentAccount && onSelectTheme(currentAccount.id, t.id)}
                    className={`h-10 px-3 rounded-xl border inline-flex items-center gap-2 text-xs font-semibold transition-all cursor-pointer min-w-0 ${
                      isSelected
                        ? "border-primary/50 bg-primary/8 ring-1 ring-primary/20 text-on-surface shadow-2xs"
                        : "border-surface-container-high/70 bg-surface-container-lowest hover:bg-surface-container-low text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0"
                      style={{ backgroundColor: t.dot }}
                    />
                    <span className="truncate flex-1 text-left">{t.name}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-primary shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Pie */}
        <div className="px-5 py-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] sm:pb-3.5 bg-surface-container-low/40 border-t border-surface-container-high/60 flex items-center justify-between gap-2">
          <span className="text-[11px] text-on-surface-variant">
            Se guarda automáticamente
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center h-9 px-4 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            Listo
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function CuentasView({
  cuentas,
  espacioId,
  openModal,
  loadData,
  setSuccessNotice,
}: {
  cuentas: Cuenta[];
  espacioId: string;
  openModal: () => void;
  loadData: () => Promise<void>;
  setSuccessNotice: (msg: string | null) => void;
}) {
  const { openModal: openDashboardModal } = useDashboard();
  const [modalColoresOpen, setModalColoresOpen] = useState(false);
  const [cuentaAEditar, setCuentaAEditar] = useState<Cuenta | null>(null);
  const [cuentaAEliminar, setCuentaAEliminar] = useState<Cuenta | null>(null);
  const [cuentaDetalle, setCuentaDetalle] = useState<Cuenta | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<"activas" | "archivadas">("activas");
  const [archivadasLoaded, setArchivadasLoaded] = useState(false);
  const [cuentasArchivadas, setCuentasArchivadas] = useState<Cuenta[]>([]);
  const [loadingArchivadas, setLoadingArchivadas] = useState(false);

  const totalLiquidez = useMemo(() => {
    return cuentas.reduce((acc, c) => acc + (Number(c.saldo) || 0), 0);
  }, [cuentas]);

  const cuentaPrincipal = useMemo(() => {
    if (cuentas.length === 0) return null;
    const sorted = [...cuentas].sort((a, b) => (Number(b.saldo) || 0) - (Number(a.saldo) || 0));
    const top = sorted[0];
    const saldoTop = Number(top.saldo) || 0;
    if (saldoTop <= 0) return null;
    const pct = totalLiquidez > 0 ? Math.round((saldoTop / totalLiquidez) * 100) : null;
    return { nombre: top.nombre, pct };
  }, [cuentas, totalLiquidez]);

  const [selectedAccountId, setSelectedAccountId] = useState<string>(cuentas[0]?.id ?? "");
  const [themeMap, setThemeMap] = useState<Record<string, string>>(() => {
    if (typeof window === "undefined") return {};
    const map: Record<string, string> = {};
    cuentas.forEach((c) => {
      try {
        const saved = localStorage.getItem(`finpal_account_color_${c.id}`);
        if (saved) map[c.id] = saved;
      } catch {}
    });
    return map;
  });

  const cargarArchivadas = useCallback(async () => {
    setLoadingArchivadas(true);
    try {
      const data = await getCuentasArchivadasConSaldo(espacioId);
      setCuentasArchivadas(data);
      setArchivadasLoaded(true);
    } catch (err) {
      console.error("Error al cargar cuentas archivadas:", err);
    } finally {
      setLoadingArchivadas(false);
    }
  }, [espacioId]);

  const handleSelectTab = async (tab: "activas" | "archivadas") => {
    setActiveTab(tab);
    if (tab === "archivadas") {
      await cargarArchivadas();
    }
  };

  const handleConfirmEliminarOArchivar = async () => {
    if (!cuentaAEliminar) return;
    setIsProcessing(true);
    try {
      const res = await eliminarODesactivarCuenta(cuentaAEliminar.id, espacioId);
      if ("error" in res && res.error) {
        alert(res.error);
      } else if ("success" in res && res.success) {
        setSuccessNotice(res.message);
        await loadData();
        if (activeTab === "archivadas" || archivadasLoaded) {
          await cargarArchivadas();
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "desconocido";
      alert("Error al procesar la acción: " + msg);
    } finally {
      setIsProcessing(false);
      setCuentaAEliminar(null);
    }
  };

  const handleReactivarCuenta = async (cuenta: Cuenta) => {
    setIsProcessing(true);
    try {
      const res = await reactivarCuenta(cuenta.id, espacioId);
      if ("error" in res && res.error) {
        alert(res.error);
      } else if ("success" in res && res.success) {
        setSuccessNotice(res.message);
        await loadData();
        await cargarArchivadas();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "desconocido";
      alert("Error al reactivar cuenta: " + msg);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSelectTheme = (accountId: string, themeId: string) => {
    setThemeMap((prev) => ({ ...prev, [accountId]: themeId }));
    try {
      localStorage.setItem(`finpal_account_color_${accountId}`, themeId);
    } catch {}
  };

  const handleOpenColorModal = (accountId?: string) => {
    if (accountId) setSelectedAccountId(accountId);
    else if (cuentas.length > 0) setSelectedAccountId(cuentas[0].id);
    setModalColoresOpen(true);
  };

  const TIPO_LABELS: Record<string, string> = {
    efectivo: "Efectivo",
    banco: "Cuenta bancaria",
    billetera_movil: "Billetera móvil",
    ahorro: "Cuenta de ahorro",
    otra: "Otra",
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-surface-container-high/60"
      >
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-on-surface">Cuentas y Billeteras</h1>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Saldos disponibles, bancos, efectivo y billeteras digitales activas.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {cuentas.length > 0 && (
            <button
              type="button"
              onClick={() => handleOpenColorModal()}
              className="h-9 w-9 sm:w-auto sm:px-3.5 rounded-xl border border-surface-container-high/80 bg-surface-container-lowest hover:bg-surface-container text-on-surface text-xs font-semibold shadow-2xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
              title="Personalizar colores de tarjetas"
            >
              <Palette className="w-4 h-4 text-primary shrink-0" />
              <span className="hidden sm:inline">Estilo</span>
            </button>
          )}

          <button
            className="h-9 px-3.5 rounded-xl bg-primary text-on-primary text-xs font-semibold shadow-xs hover:bg-primary-container inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            onClick={openModal}
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Nueva cuenta</span>
          </button>
        </div>
      </motion.div>

      {cuentas.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="bg-surface-container-lowest border border-surface-container-high/80 rounded-2xl px-5 py-4 sm:px-6 sm:py-5 shadow-2xs flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-on-surface-variant">
              Liquidez total disponible
            </p>
            <div className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums text-on-surface mt-1 truncate">
              {money(totalLiquidez)}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 sm:gap-6 pt-3 sm:pt-0 border-t sm:border-t-0 border-surface-container-high/60 shrink-0">
            <div>
              <p className="text-[11px] font-medium text-on-surface-variant">Cuentas activas</p>
              <p className="text-sm font-bold text-on-surface tabular-nums mt-0.5">
                {cuentas.length} {cuentas.length === 1 ? "cuenta" : "cuentas"}
              </p>
            </div>

            {cuentaPrincipal && (
              <div className="pl-5 sm:pl-6 border-l border-surface-container-high/70 max-w-[200px]">
                <p className="text-[11px] font-medium text-on-surface-variant">Mayor saldo</p>
                <p className="text-sm font-bold text-on-surface mt-0.5 truncate tabular-nums">
                  {cuentaPrincipal.nombre}
                  {cuentaPrincipal.pct !== null && (
                    <span className="font-mono text-xs font-semibold text-on-surface-variant ml-1.5">
                      {cuentaPrincipal.pct}%
                    </span>
                  )}
                </p>
              </div>
            )}
          </div>
        </motion.div>
      )}

      <div className="flex items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Estado de cuentas"
          className="inline-flex items-center gap-1 bg-surface-container-low p-1 rounded-xl border border-surface-container-high/50"
        >
          {(
            [
              { id: "activas" as const, label: "Activas", count: cuentas.length },
              {
                id: "archivadas" as const,
                label: "Archivadas",
                count: archivadasLoaded ? cuentasArchivadas.length : null,
              },
            ] as const
          ).map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectTab(tab.id)}
                className={`relative h-7 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? "text-on-surface"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="cuentas-active-tab-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-surface-container-lowest shadow-2xs border border-surface-container-high/60"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  {tab.id === "archivadas" && <Archive className="w-3.5 h-3.5 shrink-0 opacity-75" />}
                  <span>{tab.label}</span>
                  {tab.count !== null && (
                    <span
                      className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-md tabular-nums leading-none ${
                        isActive
                          ? "bg-primary/10 text-primary"
                          : "bg-surface-container text-on-surface-variant"
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {activeTab === "activas" ? (
          <motion.div
            key="cuentas-activas"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {cuentas.length === 0 && (
              <div className="py-12 px-4 rounded-2xl border-2 border-dashed border-surface-container-high/70 bg-surface-container-lowest/40 text-center col-span-full max-w-md mx-auto">
                <div className="w-10 h-10 rounded-xl bg-surface-container text-on-surface-variant flex items-center justify-center mx-auto mb-2.5">
                  <WalletCards className="w-5 h-5" />
                </div>
                <p className="text-sm font-bold text-on-surface">Sin cuentas activas</p>
                <p className="text-xs text-on-surface-variant mt-1">Registra tu primera cuenta o billetera para controlar tu liquidez.</p>
                <button
                  type="button"
                  onClick={openModal}
                  className="mt-3.5 h-9 px-4 rounded-xl bg-primary text-on-primary text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap"
                >
                  <Plus className="w-4 h-4 shrink-0" />
                  <span>Crear primera cuenta</span>
                </button>
              </div>
            )}
            {cuentas.map((c, i) => (
              <AccountCardItem
                key={c.id}
                c={c}
                index={i}
                tipoLabel={TIPO_LABELS[c.tipo] ?? c.tipo}
                themeId={themeMap[c.id] ?? ACCOUNT_CARD_THEMES[i % ACCOUNT_CARD_THEMES.length].id}
                onEdit={(cuenta) => setCuentaAEditar(cuenta)}
                onDelete={(cuenta) => setCuentaAEliminar(cuenta)}
                onOpenDetails={(cuenta) => setCuentaDetalle(cuenta)}
              />
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="cuentas-archivadas"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-4"
          >
            {loadingArchivadas ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 skeleton-shimmer" aria-busy="true" aria-label="Cargando cuentas archivadas">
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
            ) : cuentasArchivadas.length === 0 ? (
              <div className="py-12 px-4 rounded-2xl border border-dashed border-surface-container-high/80 bg-surface-container-lowest/40 text-center max-w-md mx-auto">
                <div className="w-10 h-10 rounded-xl bg-surface-container text-on-surface-variant flex items-center justify-center mx-auto mb-2.5">
                  <Archive className="w-5 h-5" />
                </div>
                <p className="text-sm font-bold text-on-surface">Sin cuentas archivadas</p>
                <p className="text-xs text-on-surface-variant mt-1">
                  Las cuentas que archives conservarán su historial contable y podrás reactivarlas aquí.
                </p>
              </div>
            ) : (
              <>
                <p className="text-xs text-on-surface-variant">
                  Estas cuentas no aparecen en selectores de nuevos movimientos, pero conservan su historial y puedes reactivarlas cuando quieras.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {cuentasArchivadas.map((c, i) => (
                    <AccountCardItem
                      key={c.id}
                      c={c}
                      index={i}
                      tipoLabel={TIPO_LABELS[c.tipo] ?? c.tipo}
                      themeId="charcoal"
                      isArchived={true}
                      onReactivate={handleReactivarCuenta}
                    />
                  ))}
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {modalColoresOpen && (
          <ModalPersonalizarColores
            cuentas={cuentas}
            selectedAccountId={selectedAccountId}
            onSelectAccount={setSelectedAccountId}
            themeMap={themeMap}
            onSelectTheme={handleSelectTheme}
            onClose={() => setModalColoresOpen(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {cuentaAEditar && (
          <ModalEditarCuenta
            cuenta={cuentaAEditar}
            espacioId={espacioId}
            onClose={() => setCuentaAEditar(null)}
            onSuccess={async () => {
              setSuccessNotice("¡Cuenta actualizada correctamente!");
              await loadData();
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {cuentaDetalle && (
          <ModalDetalleCuenta
            cuenta={cuentaDetalle}
            tipoLabel={TIPO_LABELS[cuentaDetalle.tipo] ?? cuentaDetalle.tipo}
            theme={
              ACCOUNT_CARD_THEMES.find(
                (t) =>
                  t.id ===
                  (themeMap[cuentaDetalle.id] === "blue"
                    ? "ocean"
                    : themeMap[cuentaDetalle.id] === "charcoal"
                    ? "obsidian"
                    : themeMap[cuentaDetalle.id] ?? ACCOUNT_CARD_THEMES[0].id)
              ) ?? ACCOUNT_CARD_THEMES[0]
            }
            onClose={() => setCuentaDetalle(null)}
            onEdit={() => {
              const c = cuentaDetalle;
              setCuentaDetalle(null);
              setCuentaAEditar(c);
            }}
            onDelete={() => {
              const c = cuentaDetalle;
              setCuentaDetalle(null);
              setCuentaAEliminar(c);
            }}
            onOpenMovement={() => openDashboardModal("movement")}
          />
        )}
      </AnimatePresence>

      {cuentaAEliminar && (
        <ConfirmDialog
          isOpen={true}
          title={
            cuentaAEliminar.saldo > 0
              ? `¿Deseas archivar "${cuentaAEliminar.nombre}"?`
              : `¿Eliminar o archivar "${cuentaAEliminar.nombre}"?`
          }
          description={
            <div className="space-y-3 pt-1">
              {/* Tarjeta resumen de la cuenta a ancho completo */}
              <div className="p-3.5 rounded-2xl bg-surface-container-low/80 border border-surface-container-high/80 flex items-center justify-between shadow-2xs">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant block font-mono">
                    {TIPO_LABELS[cuentaAEliminar.tipo] ?? cuentaAEliminar.tipo}
                  </span>
                  <span className="font-heading font-extrabold text-base text-on-surface block leading-tight">
                    {cuentaAEliminar.nombre}
                  </span>
                </div>
                <div className="text-right space-y-0.5 shrink-0 pl-3">
                  <span className="text-[10px] font-semibold text-on-surface-variant block uppercase tracking-wider font-mono">
                    Saldo actual
                  </span>
                  <span
                    className={`font-mono font-extrabold text-base block leading-tight ${
                      cuentaAEliminar.saldo > 0 ? "text-amber-600 dark:text-amber-400" : "text-on-surface"
                    }`}
                  >
                    {money(cuentaAEliminar.saldo)}
                  </span>
                </div>
              </div>

              {/* Lista con puntos resumidos */}
              <div className="space-y-2 pt-1">
                <p className="font-semibold text-xs text-on-surface">
                  {cuentaAEliminar.saldo > 0
                    ? "Tu cuenta tiene lo siguiente y cambiará su estado:"
                    : "Detalles de la acción:"}
                </p>
                <div className="space-y-2 text-xs text-on-surface-variant">
                  {cuentaAEliminar.saldo > 0 && (
                    <div className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                      <p className="leading-relaxed">
                        <strong className="text-on-surface">Saldo de {money(cuentaAEliminar.saldo)}:</strong> el saldo se conserva registrado, pero la cuenta quedará inactiva para nuevas operaciones.
                      </p>
                    </div>
                  )}
                  <div className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                    <p className="leading-relaxed">
                      <strong className="text-on-surface">Historial contable:</strong> se mantendrán todas tus transacciones y cobros pasados intactos.
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                    <p className="leading-relaxed">
                      <strong className="text-on-surface">Visibilidad:</strong> se ocultará de los selectores diarios para mantener tu panel ordenado.
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                    <p className="leading-relaxed">
                      <strong className="text-on-surface">Recuperable:</strong> podrás consultar su historial o reactivarla cuando quieras en <em>&ldquo;Cuentas archivadas&rdquo;</em>.
                    </p>
                  </div>
                  {cuentaAEliminar.saldo === 0 && (
                    <div className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                      <p className="leading-relaxed">
                        <strong className="text-on-surface">Sin movimientos:</strong> si nunca tuvo movimientos registrados, se borrará definitivamente del sistema.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          }
          useSlider={true}
          sliderLabel={
            cuentaAEliminar.saldo > 0
              ? "Desliza para archivar cuenta"
              : "Desliza para confirmar"
          }
          submitting={isProcessing}
          confirmText={cuentaAEliminar.saldo > 0 ? "Archivar cuenta" : "Confirmar acción"}
          cancelText="Cancelar y volver"
          variant={cuentaAEliminar.saldo > 0 ? "warning" : "danger"}
          onConfirm={handleConfirmEliminarOArchivar}
          onCancel={() => {
            if (!isProcessing) setCuentaAEliminar(null);
          }}
        />
      )}
    </div>
  );
}

function MovimientosView({
  movimientos,
  openModal,
  espacioId,
  loadData,
  setSuccessNotice,
  onVerNota,
}: {
  movimientos: Movimiento[];
  openModal: () => void;
  espacioId: string;
  loadData: () => Promise<void>;
  setSuccessNotice: (msg: string | null) => void;
  onVerNota: (titulo: string, subtitulo?: string, texto?: string | null) => void;
}) {
  const [busqueda, setBusqueda] = useState("");
  const [filtroTipo, setFiltroTipo] = useState<
    "todos" | "ingreso" | "gasto" | "otros" | "cobro" | "transferencia" | "ajuste"
  >("todos");
  const [otrosMenuOpen, setOtrosMenuOpen] = useState(false);
  const otrosMenuRef = useRef<HTMLDivElement>(null);
  const [pagina, setPagina] = useState(1);
  const [porPagina, setPorPagina] = useState(9);
  const [movimientoAEliminar, setMovimientoAEliminar] = useState<Movimiento | null>(null);
  const [isEliminando, setIsEliminando] = useState(false);
  const [mostrarAuditoria, setMostrarAuditoria] = useState(false);
  const [viewMode, setViewMode] = useState<"feed" | "compact">("feed");

  useEffect(() => {
    if (!otrosMenuOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (otrosMenuRef.current && !otrosMenuRef.current.contains(e.target as Node)) {
        setOtrosMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOtrosMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [otrosMenuOpen]);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem("finpal_movimientos_view");
        if (saved === "feed" || saved === "compact") {
          setViewMode(saved);
        }
      } catch {
        // Ignorar si localStorage no está disponible
      }
    });
  }, []);

  const handleConfirmEliminar = async () => {
    if (!movimientoAEliminar || !espacioId) return;
    setIsEliminando(true);
    try {
      const res = await eliminarMovimiento(movimientoAEliminar.id, espacioId);
      if ("error" in res && res.error) {
        setSuccessNotice(res.error);
      } else if ("success" in res && res.success) {
        setSuccessNotice(res.message);
        await loadData();
      }
    } finally {
      setIsEliminando(false);
      setMovimientoAEliminar(null);
    }
  };

  const filtrados = useMemo(() => {
    return movimientos.filter((m) => {
      if (filtroTipo === "ingreso" && m.tipo !== "ingreso") return false;
      if (filtroTipo === "gasto" && m.tipo !== "gasto") return false;
      if (filtroTipo === "otros" && (m.tipo === "ingreso" || m.tipo === "gasto")) return false;
      if (filtroTipo === "cobro" && m.tipo !== "pago_prestamo" && m.tipo !== "entrega_prestamo") return false;
      if (filtroTipo === "transferencia" && !m.tipo.startsWith("transferencia")) return false;
      if (filtroTipo === "ajuste" && m.tipo !== "ajuste") return false;

      if (busqueda.trim()) {
        const q = busqueda.toLowerCase().trim();
        const cuentaNombre = (Array.isArray(m.cuentas_dinero)
          ? (m.cuentas_dinero[0] as unknown as { nombre?: string })?.nombre
          : (m.cuentas_dinero as unknown as { nombre?: string })?.nombre) ?? "";
        const catNombre = (rel(m.categorias)?.nombre ?? "").toLowerCase();
        const desc = (m.descripcion ?? "").toLowerCase();
        const montoStr = String(m.monto);
        if (!desc.includes(q) && !cuentaNombre.toLowerCase().includes(q) && !catNombre.includes(q) && !montoStr.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [movimientos, filtroTipo, busqueda]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / porPagina));
  const paginaClamped = Math.min(pagina, totalPaginas);
  const inicio = (paginaClamped - 1) * porPagina;
  const paginados = filtrados.slice(inicio, inicio + porPagina);

  const cambiarFiltro = (nuevoTipo: typeof filtroTipo) => {
    setFiltroTipo(nuevoTipo);
    setOtrosMenuOpen(false);
    setPagina(1);
  };

  const isOtrosActive =
    filtroTipo === "otros" ||
    filtroTipo === "cobro" ||
    filtroTipo === "transferencia" ||
    filtroTipo === "ajuste";

  const otrosLabel =
    filtroTipo === "cobro"
      ? "Préstamos"
      : filtroTipo === "transferencia"
      ? "Transferencias"
      : filtroTipo === "ajuste"
      ? "Ajustes"
      : "Otros";

  const cambiarBusqueda = (texto: string) => {
    setBusqueda(texto);
    setPagina(1);
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-surface-container-high/60"
      >
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-on-surface">Movimientos</h1>
          <p className="text-xs text-on-surface-variant mt-0.5">Libro mayor de ingresos, gastos, cobros y transferencias entre cuentas.</p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setMostrarAuditoria(true)}
            className="flex-1 sm:flex-initial h-9 px-3.5 rounded-xl border border-surface-container-high/80 bg-surface-container-lowest hover:bg-surface-container text-xs font-semibold text-on-surface inline-flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
            title="Ver historial de cobros revertidos y movimientos eliminados"
            aria-label="Historial de eliminaciones"
          >
            <History className="w-4 h-4 text-primary shrink-0" />
            <span className="sm:hidden">Historial</span>
            <span className="hidden sm:inline">Historial de eliminaciones</span>
          </button>
          <button
            type="button"
            className="flex-1 sm:flex-initial h-9 px-3.5 rounded-xl bg-primary text-on-primary text-xs font-semibold shadow-xs hover:bg-primary-container inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            onClick={openModal}
            aria-label="Registrar movimiento"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span className="sm:hidden">Registrar</span>
            <span className="hidden sm:inline">Registrar movimiento</span>
          </button>
        </div>
      </motion.div>

      {/* Ingresos y gastos fijos / recurrentes */}
      <RecurrentesSection espacioId={espacioId} onExecuted={loadData} />

      {/* Barra de Filtros, Búsqueda y Conmutador */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.26, delay: 0.04 }}
        className="relative z-20 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3"
      >
        {/* Pestañas de tipo: 4 pills + Otros ▾ en móvil/tablet; 6 pills directas en desktop */}
        <div className="hidden lg:flex items-center gap-1 bg-surface-container-low p-1 rounded-xl">
          {[
            { id: "todos", label: "Todos" },
            { id: "ingreso", label: "Ingresos" },
            { id: "gasto", label: "Gastos" },
            { id: "cobro", label: "Préstamos" },
            { id: "transferencia", label: "Transferencias" },
            { id: "ajuste", label: "Ajustes" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => cambiarFiltro(t.id as typeof filtroTipo)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                filtroTipo === t.id
                  ? "bg-primary text-on-primary shadow-xs"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex lg:hidden items-center gap-1 bg-surface-container-low p-1 rounded-xl w-fit max-w-full">
          {[
            { id: "todos", label: "Todos" },
            { id: "ingreso", label: "Ingresos" },
            { id: "gasto", label: "Gastos" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => cambiarFiltro(t.id as typeof filtroTipo)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                filtroTipo === t.id
                  ? "bg-primary text-on-primary shadow-xs"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {t.label}
            </button>
          ))}

          {/* 4.º botón: popover flotante para Otros / Préstamos / Transferencias / Ajustes */}
          <div ref={otrosMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setOtrosMenuOpen((v) => !v)}
              aria-expanded={otrosMenuOpen}
              aria-haspopup="menu"
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isOtrosActive
                  ? "bg-primary text-on-primary shadow-xs"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <span>{otrosLabel}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                  otrosMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {otrosMenuOpen && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 sm:left-0 top-[calc(100%+6px)] w-48 bg-surface-container-lowest border border-surface-container-high/80 rounded-2xl shadow-xl z-40 p-1.5 space-y-0.5"
                >
                  {[
                    { id: "otros" as const, label: "Todos en Otros", icon: Sliders },
                    { id: "cobro" as const, label: "Préstamos", icon: HandCoins },
                    { id: "transferencia" as const, label: "Transferencias", icon: ArrowLeftRight },
                    { id: "ajuste" as const, label: "Ajustes", icon: Scale },
                  ].map((opt) => {
                    const IconComp = opt.icon;
                    const selected = filtroTipo === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="menuitem"
                        onClick={() => cambiarFiltro(opt.id)}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                          selected
                            ? "bg-primary/10 text-primary font-bold"
                            : "text-on-surface hover:bg-surface-container-low font-medium"
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <IconComp className={`w-3.5 h-3.5 shrink-0 ${selected ? "text-primary" : "text-on-surface-variant"}`} />
                          <span className="truncate">{opt.label}</span>
                        </span>
                        {selected && <Check className="w-3.5 h-3.5 text-primary shrink-0" />}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Buscador + Conmutador */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => cambiarBusqueda(e.target.value)}
              placeholder="Buscar concepto, categoría o cuenta..."
              className="w-full h-9 pl-9 pr-8 rounded-xl bg-surface-container-lowest border border-surface-container-high/80 text-xs text-on-surface focus:outline-none focus:border-primary"
            />
            {busqueda && (
              <button
                type="button"
                onClick={() => cambiarBusqueda("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => {
                setViewMode("feed");
                try { localStorage.setItem("finpal_movimientos_view", "feed"); } catch {}
              }}
              aria-pressed={viewMode === "feed"}
              aria-label="Vista en cuadrícula"
              title="Vista en cuadrícula"
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === "feed"
                  ? "bg-surface-container-lowest text-primary shadow-2xs"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode("compact");
                try { localStorage.setItem("finpal_movimientos_view", "compact"); } catch {}
              }}
              aria-pressed={viewMode === "compact"}
              aria-label="Vista en lista"
              title="Vista en lista"
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === "compact"
                  ? "bg-surface-container-lowest text-primary shadow-2xs"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Lista vacía */}
      {paginados.length === 0 ? (
        <div className="bg-surface-container-lowest border border-surface-container-high/70 rounded-2xl p-8 sm:p-12 text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant">
            <ArrowLeftRight className="w-6 h-6 text-primary" />
          </div>
          <h3 className="text-sm font-bold text-on-surface">No hay movimientos registrados</h3>
          <p className="text-xs text-on-surface-variant max-w-sm mx-auto">
            No se encontraron transacciones con los filtros actuales. Registra un ingreso o gasto para ver el flujo.
          </p>
        </div>
      ) : viewMode === "feed" ? (
        /* VISTA 1: Cuadrícula de Movimientos Tech Minimalista */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginados.map((m) => {
            const isPositive = ["ingreso", "pago_prestamo", "transferencia_entrada"].includes(m.tipo)
              || (m.tipo === "ajuste" && m.ajuste_sentido === "sumar");
            const badge = getTipoMovimientoBadge(m.tipo, m.ajuste_sentido);
            const BadgeIcon = badge.Icon;
            const cuentaNombre = (Array.isArray(m.cuentas_dinero)
              ? (m.cuentas_dinero[0] as unknown as { nombre?: string })?.nombre
              : (m.cuentas_dinero as unknown as { nombre?: string })?.nombre) ?? "—";
            const catNombre = rel(m.categorias)?.nombre;
            const tituloPrincipal = catNombre || badge.label;
            const notaLimpia = m.descripcion ? fixSpanishEncoding(m.descripcion).trim() : "";
            const tieneNota = notaLimpia.length > 0;
            const isCobro = m.tipo === "pago_prestamo" || Boolean(m.pago_prestamo_id);
            const isManual = !m.prestamo_id && !m.pago_prestamo_id;

            return (
              <div
                key={m.id}
                className={`bg-surface-container-lowest bg-gradient-to-br border border-surface-container-high/80 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-3.5 group ${
                  isPositive
                    ? "from-emerald-500/[0.07] via-emerald-500/[0.01] to-transparent hover:border-emerald-500/40"
                    : "from-rose-500/[0.07] via-rose-500/[0.01] to-transparent hover:border-rose-500/40"
                }`}
              >
                {/* Cabecera del Movimiento */}
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-2xs ${
                        isPositive ? "kpi-icon-emerald" : "kpi-icon-rose"
                      }`}
                    >
                      {isPositive ? (
                        <ArrowDownLeft className="w-4.5 h-4.5" />
                      ) : (
                        <ArrowUpRight className="w-4.5 h-4.5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-on-surface truncate group-hover:text-primary transition-colors">
                        {tituloPrincipal}
                      </h4>
                      <p className="text-xs text-on-surface-variant truncate font-medium">
                        {cuentaNombre}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${badge.badgeClass}`}>
                      <BadgeIcon className="w-2.5 h-2.5 shrink-0" />
                      <span>{badge.label}</span>
                    </span>
                  </div>
                </div>

                {/* Monto Total y Mini-grilla 2×2 */}
                <div className="space-y-3 py-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs text-on-surface-variant font-medium">
                      {isPositive ? "Ingreso acreditado" : "Salida registrada"}
                    </span>
                    <span className={`font-heading text-xl font-extrabold tabular-nums whitespace-nowrap ${
                      isPositive ? "text-primary" : "text-rose-600 dark:text-rose-400"
                    }`}>
                      {isPositive ? "+" : "−"}{money(Number(m.monto))}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                    <div className="min-w-0">
                      <span className="block text-[11px] text-outline">Cuenta</span>
                      <span className="font-medium text-on-surface block truncate">
                        {cuentaNombre}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] text-outline">Fecha</span>
                      <span className="font-medium text-on-surface tabular-nums block truncate">
                        {formatDateEs(m.ocurrido_en)}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] text-outline">Tipo</span>
                      <span className="font-medium text-on-surface block truncate">
                        {badge.label}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[11px] text-outline">Categoría</span>
                      <span className="font-medium text-on-surface block truncate">
                        {catNombre ?? "Sin categoría"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Acciones Rápidas Minimalistas */}
                <div className="pt-2.5 border-t border-surface-container-high/50 flex items-center justify-between gap-1.5 text-xs">
                  {tieneNota ? (
                    <button
                      type="button"
                      onClick={() =>
                        onVerNota(
                          "Nota del movimiento",
                          `${tituloPrincipal} · ${formatDateEs(m.ocurrido_en)}`,
                          notaLimpia,
                        )
                      }
                      className="text-on-surface-variant hover:text-primary font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      title="Ver nota completa"
                    >
                      <FileText className="w-3.5 h-3.5 text-primary shrink-0" />
                      <span>Ver nota</span>
                    </button>
                  ) : (
                    <span className="text-[11px] text-outline">Sin nota</span>
                  )}

                  {isCobro ? (
                    <button
                      type="button"
                      onClick={() => setMovimientoAEliminar(m)}
                      className="p-1 rounded-lg text-amber-600 dark:text-amber-400 hover:bg-surface-container transition-colors cursor-pointer"
                      title="Deshacer y revertir cobro registrado por error"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  ) : isManual ? (
                    <button
                      type="button"
                      onClick={() => setMovimientoAEliminar(m)}
                      className="p-1 rounded-lg text-on-surface-variant hover:text-rose-600 hover:bg-surface-container transition-colors cursor-pointer"
                      title="Eliminar este movimiento"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setMovimientoAEliminar(m)}
                      className="p-1 rounded-lg text-on-surface-variant hover:text-rose-600 hover:bg-surface-container transition-colors cursor-pointer"
                      title="Eliminar y revertir préstamo entregado"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* VISTA 2: Lista Compacta Tech (alineada con Cobros) */
        <div className="space-y-2.5">
          {paginados.map((m) => {
            const isPositive = ["ingreso", "pago_prestamo", "transferencia_entrada"].includes(m.tipo)
              || (m.tipo === "ajuste" && m.ajuste_sentido === "sumar");
            const badge = getTipoMovimientoBadge(m.tipo, m.ajuste_sentido);
            const BadgeIcon = badge.Icon;
            const cuentaNombre = (Array.isArray(m.cuentas_dinero)
              ? (m.cuentas_dinero[0] as unknown as { nombre?: string })?.nombre
              : (m.cuentas_dinero as unknown as { nombre?: string })?.nombre) ?? "—";
            const catNombre = rel(m.categorias)?.nombre;
            const tituloPrincipal = catNombre || badge.label;
            const notaLimpia = m.descripcion ? fixSpanishEncoding(m.descripcion).trim() : "";
            const tieneNota = notaLimpia.length > 0;
            const isCobro = m.tipo === "pago_prestamo" || Boolean(m.pago_prestamo_id);
            const isManual = !m.prestamo_id && !m.pago_prestamo_id;

            return (
              <div
                key={m.id}
                className="bg-surface-container-lowest border border-surface-container-high/80 rounded-xl p-3 sm:px-4 sm:py-3 shadow-2xs hover:shadow-xs transition-all flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                {/* Izquierda: icono + título corto + fecha/cuenta */}
                <div className="flex items-center gap-3 min-w-[200px]">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border shadow-2xs ${
                    isPositive
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                      : "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20"
                  }`}>
                    {isPositive ? (
                      <ArrowDownLeft className="w-4 h-4" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-sm text-on-surface truncate">
                      {tituloPrincipal}
                    </h4>
                    <div className="flex items-center gap-1.5 text-[11px] text-on-surface-variant font-mono">
                      <span>{formatDateEs(m.ocurrido_en)}</span>
                      <span>·</span>
                      <span className="truncate font-sans">{cuentaNombre}</span>
                    </div>
                  </div>
                </div>

                {/* Centro: badge de tipo + pill opcional para nota */}
                <div className="flex flex-wrap items-center gap-1.5 flex-1 md:justify-center">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${badge.badgeClass}`}>
                    <BadgeIcon className="w-2.5 h-2.5 shrink-0" />
                    <span>{badge.label}</span>
                  </span>
                  {tieneNota && (
                    <button
                      type="button"
                      onClick={() =>
                        onVerNota(
                          "Nota del movimiento",
                          `${tituloPrincipal} · ${formatDateEs(m.ocurrido_en)}`,
                          notaLimpia,
                        )
                      }
                      className="tech-pill hover:border-primary/40 cursor-pointer text-primary inline-flex items-center gap-1"
                      title="Ver nota completa"
                    >
                      <FileText className="w-2.5 h-2.5 shrink-0" />
                      <span>Ver nota</span>
                    </button>
                  )}
                </div>

                {/* Derecha: monto y acciones */}
                <div className="flex items-center justify-between md:justify-end gap-3 shrink-0">
                  <div className="text-left md:text-right">
                    <span className={`font-mono text-sm font-bold whitespace-nowrap block ${
                      isPositive ? "text-primary" : "text-rose-600 dark:text-rose-400"
                    }`}>
                      {isPositive ? "+" : "−"}{money(Number(m.monto))}
                    </span>
                    <span className="text-[10px] text-on-surface-variant uppercase tracking-wider block">
                      {isPositive ? "Ingreso" : "Salida"}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {tieneNota && (
                      <button
                        type="button"
                        onClick={() =>
                          onVerNota(
                            "Nota del movimiento",
                            `${tituloPrincipal} · ${formatDateEs(m.ocurrido_en)}`,
                            notaLimpia,
                          )
                        }
                        className="p-1.5 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors cursor-pointer"
                        title="Ver nota del movimiento"
                      >
                        <FileText className="w-4 h-4" />
                      </button>
                    )}

                    {isCobro ? (
                      <button
                        type="button"
                        onClick={() => setMovimientoAEliminar(m)}
                        className="p-1.5 rounded-lg text-amber-600 dark:text-amber-400 hover:bg-surface-container cursor-pointer transition-colors"
                        title="Deshacer y revertir cobro registrado por error"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    ) : isManual ? (
                      <button
                        type="button"
                        onClick={() => setMovimientoAEliminar(m)}
                        className="p-1.5 rounded-lg text-on-surface-variant hover:text-rose-600 hover:bg-surface-container cursor-pointer transition-colors"
                        title="Eliminar movimiento"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setMovimientoAEliminar(m)}
                        className="p-1.5 rounded-lg text-on-surface-variant hover:text-rose-600 hover:bg-surface-container cursor-pointer transition-colors"
                        title="Eliminar y revertir préstamo entregado"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de Eliminación Seguro con Slider */}
      {movimientoAEliminar && (() => {
        const esCobro = movimientoAEliminar.tipo === "pago_prestamo" || Boolean(movimientoAEliminar.pago_prestamo_id);
        const esEntregaPrestamo = movimientoAEliminar.tipo === "entrega_prestamo";
        return (
          <ConfirmDialog
            isOpen={true}
            title={
              esEntregaPrestamo
                ? "¿Eliminar y revertir este préstamo?"
                : esCobro
                ? "¿Deshacer y revertir este cobro?"
                : "¿Eliminar este movimiento?"
            }
            description={
              <div className="space-y-2.5 text-xs text-on-surface-variant">
                <div className="p-3 rounded-xl bg-surface-container-low border border-surface-container-high/70 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-on-surface block">
                      {movimientoAEliminar.descripcion
                        ? fixSpanishEncoding(movimientoAEliminar.descripcion)
                        : esEntregaPrestamo
                        ? "Préstamo entregado"
                        : esCobro
                        ? "Cobro de cuota"
                        : "Movimiento"}
                    </span>
                    <span className="text-[11px]">{formatDateEs(movimientoAEliminar.ocurrido_en)}</span>
                  </div>
                  <span className="font-mono font-extrabold text-sm text-rose-600 dark:text-rose-400">
                    {money(Number(movimientoAEliminar.monto))}
                  </span>
                </div>
                <p className="leading-relaxed">
                  {esEntregaPrestamo
                    ? "Se eliminará el préstamo asociado por completo: el capital desembolsado regresará automáticamente al saldo de la cuenta de origen y cualquier cobro vinculado también será revertido. Esta acción quedará registrada en la bitácora de auditoría."
                    : esCobro
                    ? "Se revertirá este cobro por completo: se descontará el interés registrado por error, se restaurará el saldo pendiente del préstamo y se restará el monto cobrado de la cuenta de dinero. Esta acción quedará registrada en la bitácora de auditoría."
                    : movimientoAEliminar.transfer_group_id
                    ? "Este movimiento forma parte de una transferencia entre cuentas. Se eliminarán ambos asientos (salida y entrada) para mantener cuadradas tus cuentas. Quedará registrado en la auditoría."
                    : "Se eliminará este registro y el saldo de la cuenta se recalculará automáticamente. La eliminación quedará registrada en la auditoría."
                  }
                </p>
              </div>
            }
            useSlider={true}
            sliderLabel={
              esEntregaPrestamo
                ? "Desliza para eliminar y revertir préstamo"
                : esCobro
                ? "Desliza para revertir el cobro"
                : "Desliza para eliminar movimiento"
            }
            submitting={isEliminando}
            variant="danger"
            onConfirm={handleConfirmEliminar}
            onCancel={() => !isEliminando && setMovimientoAEliminar(null)}
          />
        );
      })()}

      {/* Modal de Auditoría de Eliminaciones y Reversiones */}
      <ModalAuditoriaEliminaciones
        isOpen={mostrarAuditoria}
        onClose={() => setMostrarAuditoria(false)}
        espacioId={espacioId}
      />

      <PaginationBar
        totalItems={filtrados.length}
        page={paginaClamped}
        pageSize={porPagina}
        onPageChange={setPagina}
        onPageSizeChange={setPorPagina}
      />
    </div>
  );
}

const POPULAR_TIMEZONES = [
  { value: "America/La_Paz", label: "La Paz (Bolivia · UTC-4)" },
  { value: "America/Argentina/Buenos_Aires", label: "Buenos Aires (Argentina · UTC-3)" },
  { value: "America/Santiago", label: "Santiago (Chile · UTC-3 / UTC-4)" },
  { value: "America/Lima", label: "Lima (Perú · UTC-5)" },
  { value: "America/Bogota", label: "Bogotá (Colombia · UTC-5)" },
  { value: "America/Caracas", label: "Caracas (Venezuela · UTC-4)" },
  { value: "America/Mexico_City", label: "Ciudad de México (México · UTC-6)" },
  { value: "America/Sao_Paulo", label: "São Paulo (Brasil · UTC-3)" },
  { value: "America/Madrid", label: "Madrid (España · UTC+1 / UTC+2)" },
  { value: "America/New_York", label: "Nueva York (EE.UU. · UTC-5 / UTC-4)" },
];

const POPULAR_CURRENCIES = [
  { value: "BOB", label: "Boliviano (BOB · Bs)" },
  { value: "USD", label: "Dólar estadounidense (USD · $)" },
  { value: "EUR", label: "Euro (EUR · €)" },
  { value: "ARS", label: "Peso argentino (ARS · $)" },
  { value: "CLP", label: "Peso chileno (CLP · $)" },
  { value: "PEN", label: "Sol peruano (PEN · S/)" },
  { value: "COP", label: "Peso colombiano (COP · $)" },
  { value: "MXN", label: "Peso mexicano (MXN · $)" },
  { value: "BRL", label: "Real brasileño (BRL · R$)" },
];

function ConfiguracionView({
  preferencias,
  guardarPreferencias,
  espacioId,
  espacioNombre,
  setEspacioNombre,
  zonaHoraria,
  setZonaHoraria,
  codigoMoneda,
  setCodigoMoneda,
  setSuccessNotice,
}: {
  preferencias: { colorAcento: string; modoOscuro: boolean; tasaInteresPredeterminada: number };
  guardarPreferencias: (colorAcento: string, modoOscuro: boolean, tasaInteresPredeterminada: number) => Promise<string | null>;
  espacioId: string;
  espacioNombre: string;
  setEspacioNombre: (nombre: string) => void;
  zonaHoraria: string;
  setZonaHoraria: (zona: string) => void;
  codigoMoneda: string;
  setCodigoMoneda: (moneda: string) => void;
  setSuccessNotice: (msg: string | null) => void;
}) {
  const { tipoEspacio, setTipoEspacio } = useEspacio();
  const mounted = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);
  const [color, setColor] = useState(preferencias.colorAcento);
  const [tasa, setTasa] = useState(preferencias.tasaInteresPredeterminada);
  const [zona, setZona] = useState(zonaHoraria || "America/La_Paz");
  const [moneda, setMoneda] = useState(codigoMoneda || "BOB");
  const [nombreEspacioLocal, setNombreEspacioLocal] = useState(espacioNombre || "Mi espacio");
  const [guardandoTasa, setGuardandoTasa] = useState(false);
  const [guardandoColor, setGuardandoColor] = useState(false);
  const [guardandoZona, setGuardandoZona] = useState(false);
  const [guardandoMoneda, setGuardandoMoneda] = useState(false);
  const [guardandoNombre, setGuardandoNombre] = useState(false);
  const [guardandoTipoEspacio, setGuardandoTipoEspacio] = useState(false);
  const [mostrarModalEliminarCuenta, setMostrarModalEliminarCuenta] = useState(false);
  const [textoConfirmarEliminar, setTextoConfirmarEliminar] = useState("");
  const [eliminandoCuenta, setEliminandoCuenta] = useState(false);
  const [errorEliminarCuenta, setErrorEliminarCuenta] = useState<string | null>(null);

  useEffect(() => {
    if (!mostrarModalEliminarCuenta) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !eliminandoCuenta) {
        setMostrarModalEliminarCuenta(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mostrarModalEliminarCuenta, eliminandoCuenta]);

  const ACCENT_OPTIONS: Array<{ value: string; hex: string; label: string }> = [
    { value: "verde", hex: "#006948", label: "Verde" },
    { value: "azul", hex: "#2563eb", label: "Azul" },
    { value: "violeta", hex: "#7c3aed", label: "Violeta" },
    { value: "naranja", hex: "#c2410c", label: "Naranja" },
    { value: "rosa", hex: "#e11d48", label: "Rosa" },
  ];

  const activeAccentLabel =
    ACCENT_OPTIONS.find((opt) => opt.value === color)?.label ?? color;

  const sincronizandoEspacio =
    guardandoZona || guardandoMoneda || guardandoNombre || guardandoTipoEspacio;

  async function seleccionarColor(nuevoColor: string) {
    setColor(nuevoColor);
    setGuardandoColor(true);
    const error = await guardarPreferencias(nuevoColor, preferencias.modoOscuro, tasa);
    setGuardandoColor(false);
    setSuccessNotice(error ?? "Color de acento actualizado");
  }

  async function guardarTasaPredeterminada() {
    setGuardandoTasa(true);
    const error = await guardarPreferencias(color, preferencias.modoOscuro, tasa);
    setGuardandoTasa(false);
    setSuccessNotice(error ?? "Tasa predeterminada guardada");
  }

  async function guardarZonaHoraria(nuevaZona: string) {
    setZona(nuevaZona);
    if (!espacioId) return;
    setGuardandoZona(true);
    const res = await actualizarZonaHorariaEspacio(espacioId, nuevaZona);
    setGuardandoZona(false);
    if (!res.error) {
      setZonaHoraria(nuevaZona);
      setSuccessNotice(`Zona horaria actualizada a ${nuevaZona}`);
    }
  }

  async function guardarMoneda(nuevaMoneda: string) {
    setMoneda(nuevaMoneda);
    if (!espacioId) return;
    setGuardandoMoneda(true);
    const res = await actualizarMonedaEspacio(espacioId, nuevaMoneda);
    setGuardandoMoneda(false);
    if (!res.error) {
      setCodigoMoneda(nuevaMoneda);
      setSuccessNotice(`Moneda actualizada a ${nuevaMoneda}`);
    }
  }

  async function guardarNombreDelEspacio() {
    if (!espacioId || !nombreEspacioLocal.trim()) return;
    setGuardandoNombre(true);
    const res = await actualizarNombreEspacio(espacioId, nombreEspacioLocal.trim());
    setGuardandoNombre(false);
    if (!res.error) {
      setEspacioNombre(nombreEspacioLocal.trim());
      setSuccessNotice("Nombre del espacio actualizado");
    }
  }

  async function guardarTipoDelEspacio(nuevoTipo: TipoEspacio) {
    if (nuevoTipo === tipoEspacio) return;
    setTipoEspacio(nuevoTipo);
    if (!espacioId) return;
    setGuardandoTipoEspacio(true);
    const res = await actualizarTipoEspacio(espacioId, nuevoTipo);
    setGuardandoTipoEspacio(false);
    if (res.error) {
      setSuccessNotice(res.error);
    } else {
      setSuccessNotice("Enfoque del espacio actualizado");
    }
  }

  const WORKSPACE_MODES: Array<{ value: TipoEspacio; label: string; desc: string }> = [
    { value: "personal", label: "Personal", desc: "Sueldo, gastos y ahorro" },
    { value: "mixto", label: "Mixto", desc: "Personal + préstamos" },
    { value: "prestamos", label: "Préstamos", desc: "Cartera y cobros" },
  ];

  return (
    <div className="space-y-6 w-full">
      {/* Cabecera */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24 }}
        className="pb-4 border-b border-surface-container-high/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
      >
        <div>
          <h1 className="font-heading text-2xl sm:text-[1.65rem] font-extrabold text-on-surface tracking-tight leading-tight">
            Configuración
          </h1>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-0.5">
            Ajustes del espacio activo, apariencia y seguridad de tu cuenta.
          </p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 w-full">
        {/* Tarjeta 1: Espacio activo */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.26, delay: 0.03 }}
          className="lg:col-span-2 bg-surface-container-lowest rounded-2xl border border-surface-container-high/80 shadow-xs overflow-hidden"
        >
          <div className="px-4 py-3 bg-gradient-to-r from-emerald-500/[0.08] via-emerald-500/[0.02] to-transparent border-b border-surface-container-low flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl kpi-icon-emerald flex items-center justify-center shrink-0">
                <LayoutGrid className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <h2 className="font-heading text-sm sm:text-base font-bold text-on-surface whitespace-nowrap truncate">
                  Espacio activo
                </h2>
                <p className="hidden sm:block text-[11px] text-on-surface-variant truncate">
                  Nombre, enfoque, moneda y zona horaria sincronizados en vivo.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {sincronizandoEspacio && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span className="hidden sm:inline">Guardando...</span>
                </span>
              )}
              <Link
                href="/espacios"
                className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>Ver todos</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="p-4 sm:p-5 space-y-4">
            {/* Nombre del espacio */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-on-surface">
                Nombre del espacio
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={nombreEspacioLocal}
                  onChange={(e) => setNombreEspacioLocal(e.target.value)}
                  className="flex-1 h-10 px-3.5 rounded-xl bg-surface-container-low/70 border border-surface-container-high/80 text-sm font-medium text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                <button
                  type="button"
                  disabled={
                    guardandoNombre ||
                    !nombreEspacioLocal.trim() ||
                    nombreEspacioLocal.trim() === espacioNombre
                  }
                  onClick={guardarNombreDelEspacio}
                  className="h-10 px-4 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors shrink-0"
                >
                  {guardandoNombre ? "..." : "Renombrar"}
                </button>
              </div>
            </div>

            {/* Enfoque del espacio */}
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-on-surface">
                Enfoque del espacio
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {WORKSPACE_MODES.map((mode) => {
                  const isActive = tipoEspacio === mode.value;
                  return (
                    <button
                      key={mode.value}
                      type="button"
                      disabled={guardandoTipoEspacio}
                      onClick={() => guardarTipoDelEspacio(mode.value)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-60 ${
                        isActive
                          ? "bg-primary/8 border-primary/45 ring-1 ring-primary/20 shadow-2xs"
                          : "bg-surface-container-low/50 border-surface-container-high/70 hover:bg-surface-container-low hover:border-surface-container-high"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-bold ${
                            isActive ? "text-primary" : "text-on-surface"
                          }`}
                        >
                          {mode.label}
                        </span>
                        {isActive && <Check className="w-3.5 h-3.5 text-primary shrink-0" />}
                      </div>
                      <span className="block text-[11px] text-on-surface-variant mt-0.5 leading-snug">
                        {mode.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Moneda y Zona horaria */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="space-y-1.5">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface">
                  <Globe className="w-3.5 h-3.5 text-primary" />
                  <span>Moneda principal</span>
                </label>
                <select
                  value={moneda}
                  onChange={(e) => guardarMoneda(e.target.value)}
                  disabled={guardandoMoneda}
                  className="w-full h-10 pl-3.5 pr-10 rounded-xl bg-surface-container-low/70 border border-surface-container-high/80 text-xs sm:text-sm font-medium text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer disabled:opacity-50"
                >
                  {POPULAR_CURRENCIES.map((cur) => (
                    <option key={cur.value} value={cur.value}>
                      {cur.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface">
                  <Clock className="w-3.5 h-3.5 text-primary" />
                  <span>Zona horaria</span>
                </label>
                <select
                  value={zona}
                  onChange={(e) => guardarZonaHoraria(e.target.value)}
                  disabled={guardandoZona}
                  className="w-full h-10 pl-3.5 pr-10 rounded-xl bg-surface-container-low/70 border border-surface-container-high/80 text-xs sm:text-sm font-medium text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer disabled:opacity-50"
                >
                  {POPULAR_TIMEZONES.map((tz) => (
                    <option key={tz.value} value={tz.value}>
                      {tz.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Tarjeta 2: Color de acento */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.26, delay: 0.06 }}
          className="bg-surface-container-lowest rounded-2xl border border-surface-container-high/80 shadow-xs overflow-hidden flex flex-col"
        >
          <div className="px-4 py-3 bg-gradient-to-r from-violet-500/[0.08] via-violet-500/[0.02] to-transparent border-b border-surface-container-low flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl kpi-icon-violet flex items-center justify-center shrink-0">
                <Palette className="w-4 h-4" />
              </span>
              <h2 className="font-heading text-sm sm:text-base font-bold text-on-surface whitespace-nowrap truncate">
                Color de acento
              </h2>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-500/15 text-violet-700 dark:text-violet-300 whitespace-nowrap shrink-0">
              {guardandoColor ? "Guardando..." : activeAccentLabel}
            </span>
          </div>

          <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {ACCENT_OPTIONS.map((opt) => {
                const isSelected = color === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={guardandoColor}
                    onClick={() => seleccionarColor(opt.value)}
                    className={`inline-flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all disabled:opacity-60 ${
                      isSelected
                        ? "border-primary/50 bg-primary/8 ring-1 ring-primary/20 shadow-2xs text-on-surface font-bold"
                        : "border-surface-container-high/70 bg-surface-container-low/50 hover:bg-surface-container-low text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full shrink-0 shadow-2xs"
                      style={{ backgroundColor: opt.hex }}
                    />
                    <span className="truncate">{opt.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-primary ml-auto shrink-0" />}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-on-surface-variant">
              Se guarda automáticamente y aplica a todos tus espacios.
            </p>
          </div>
        </motion.section>

        {/* Tarjeta 3: Parámetros de préstamos */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.26, delay: 0.09 }}
          className="bg-surface-container-lowest rounded-2xl border border-surface-container-high/80 shadow-xs overflow-hidden flex flex-col"
        >
          <div className="px-4 py-3 bg-gradient-to-r from-amber-500/[0.08] via-amber-500/[0.02] to-transparent border-b border-surface-container-low flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl kpi-icon-amber flex items-center justify-center shrink-0">
                <Percent className="w-4 h-4" />
              </span>
              <h2 className="font-heading text-sm sm:text-base font-bold text-on-surface whitespace-nowrap truncate">
                Parámetros de préstamos
              </h2>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 font-mono whitespace-nowrap shrink-0">
              {tasa}% mes
            </span>
          </div>

          <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
            <div className="space-y-2.5">
              <label className="block text-xs font-semibold text-on-surface">
                Interés mensual predeterminado
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1 sm:max-w-[180px]">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="0.01"
                    value={tasa}
                    onChange={(event) => setTasa(Number(event.target.value))}
                    className="w-full h-10 pl-3 pr-12 rounded-xl bg-surface-container-low/70 border border-surface-container-high/80 text-sm font-mono font-bold text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-on-surface-variant pointer-events-none">
                    % mes
                  </span>
                </div>
                <button
                  type="button"
                  onClick={guardarTasaPredeterminada}
                  disabled={guardandoTasa || tasa === preferencias.tasaInteresPredeterminada}
                  className="h-10 px-4 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1.5 shrink-0"
                >
                  {guardandoTasa ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Guardando</span>
                    </>
                  ) : (
                    <span>Guardar</span>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[0, 2, 3, 5].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setTasa(preset)}
                    className={`h-7 px-2.5 rounded-lg text-[11px] font-mono font-bold border transition-colors cursor-pointer ${
                      tasa === preset
                        ? "bg-primary/10 border-primary/40 text-primary"
                        : "bg-surface-container-low/70 border-surface-container-high/60 text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    {preset}%
                  </button>
                ))}
              </div>
            </div>

            {tasa > 3 ? (
              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-[11px] text-on-surface leading-relaxed flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Verifica el tope legal de interés convencional en tu país (ej. Bolivia: 3% mensual).
                </span>
              </div>
            ) : (
              <p className="text-[11px] text-on-surface-variant">
                Se sugiere al crear nuevos préstamos; no modifica créditos existentes.
              </p>
            )}
          </div>
        </motion.section>

        {/* Tarjeta 4: Privacidad y cuenta */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.26, delay: 0.12 }}
          className="lg:col-span-2 bg-surface-container-lowest rounded-2xl border border-surface-container-high/80 shadow-xs overflow-hidden"
        >
          <div className="px-4 py-3 bg-gradient-to-r from-rose-500/[0.07] via-rose-500/[0.02] to-transparent border-b border-surface-container-low flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl kpi-icon-rose flex items-center justify-center shrink-0">
                <Scale className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <h2 className="font-heading text-sm sm:text-base font-bold text-on-surface whitespace-nowrap truncate">
                  Privacidad y cuenta
                </h2>
                <p className="hidden sm:block text-[11px] text-on-surface-variant truncate">
                  Cifrado AES-256-GCM y aislamiento por RLS.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold shrink-0">
              <Link href="/terminos" target="_blank" className="text-primary hover:underline whitespace-nowrap">
                Términos
              </Link>
              <Link href="/privacidad" target="_blank" className="text-primary hover:underline whitespace-nowrap">
                Privacidad
              </Link>
            </div>
          </div>

          <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-on-surface-variant leading-relaxed max-w-xl">
              Puedes ejercer tu derecho al olvido y eliminar permanentemente tu cuenta, espacios, contactos, préstamos y movimientos. Esta acción es irreversible.
            </p>
            <button
              type="button"
              onClick={() => {
                setTextoConfirmarEliminar("");
                setErrorEliminarCuenta(null);
                setMostrarModalEliminarCuenta(true);
              }}
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl border border-error/40 bg-error-container/30 hover:bg-error-container/60 text-error text-xs font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Trash2 className="w-4 h-4 shrink-0" />
              <span>Eliminar cuenta</span>
            </button>
          </div>
        </motion.section>
      </div>

      {/* Modal de Confirmación de Derecho al Olvido / Eliminación Total (Portal) */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {mostrarModalEliminarCuenta && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="fixed inset-0 z-[60] bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
                onClick={() => !eliminandoCuenta && setMostrarModalEliminarCuenta(false)}
              >
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-label="Eliminar cuenta definitivamente"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 24 }}
                  transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
                  className="bg-surface-container-lowest border-t sm:border border-surface-container-high/80 rounded-t-3xl sm:rounded-2xl max-w-md w-full p-5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6 shadow-2xl space-y-4 will-change-transform"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex justify-center sm:hidden -mt-2 -mb-2" aria-hidden="true">
                    <span className="w-10 h-1 rounded-full bg-outline-variant/60" />
                  </div>

                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-9 h-9 rounded-xl kpi-icon-rose flex items-center justify-center shrink-0">
                        <Trash2 className="w-4.5 h-4.5" />
                      </span>
                      <div>
                        <h3 className="font-heading text-base font-bold text-on-surface">
                          Eliminar cuenta
                        </h3>
                        <p className="text-xs text-on-surface-variant">
                          Acción irreversible (Derecho al Olvido)
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={eliminandoCuenta}
                      onClick={() => setMostrarModalEliminarCuenta(false)}
                      aria-label="Cerrar confirmación"
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container cursor-pointer shrink-0"
                    >
                      <X className="w-4.5 h-4.5" />
                    </button>
                  </div>

                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    Se borrarán permanentemente todos tus espacios, contactos, préstamos, cobros, cuentas y tu usuario. Te recomendamos exportar antes tus reportes.
                  </p>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-on-surface">
                      Escribe <span className="font-mono text-error font-bold">ELIMINAR MI CUENTA</span> para confirmar:
                    </label>
                    <input
                      type="text"
                      value={textoConfirmarEliminar}
                      onChange={(e) => setTextoConfirmarEliminar(e.target.value)}
                      placeholder="ELIMINAR MI CUENTA"
                      className="w-full h-10 px-3 rounded-xl bg-surface-container-low border border-surface-container-high text-xs font-mono text-on-surface focus:outline-none focus:ring-2 focus:ring-error/30"
                    />
                  </div>

                  {errorEliminarCuenta && (
                    <p className="text-xs font-semibold text-error">{errorEliminarCuenta}</p>
                  )}

                  <div className="pt-1 flex items-center gap-2">
                    <button
                      type="button"
                      disabled={eliminandoCuenta}
                      onClick={() => setMostrarModalEliminarCuenta(false)}
                      className="flex-1 h-9 px-4 rounded-xl border border-surface-container-high text-xs font-semibold text-on-surface hover:bg-surface-container cursor-pointer inline-flex items-center justify-center whitespace-nowrap"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      disabled={
                        eliminandoCuenta ||
                        textoConfirmarEliminar.trim().toUpperCase() !== "ELIMINAR MI CUENTA"
                      }
                      onClick={async () => {
                        setEliminandoCuenta(true);
                        setErrorEliminarCuenta(null);
                        const res = await eliminarMiCuentaDefinitivamente(textoConfirmarEliminar);
                        if (res?.error) {
                          setErrorEliminarCuenta(res.error);
                          setEliminandoCuenta(false);
                        }
                      }}
                      className="flex-1 h-9 px-4 rounded-xl bg-error text-on-error text-xs font-bold hover:opacity-90 disabled:opacity-50 cursor-pointer inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      {eliminandoCuenta ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Eliminando...</span>
                        </>
                      ) : (
                        <span>Borrar todo</span>
                      )}
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
