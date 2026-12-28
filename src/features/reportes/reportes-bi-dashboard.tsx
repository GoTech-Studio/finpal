"use client";

import { useState, useCallback, useMemo, useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  SlidersHorizontal,
  FileSpreadsheet,
  Download,
  Printer,
  LayoutGrid,
  RotateCcw,
  GripVertical,
  ChevronUp,
  ChevronDown,
  X,
  BarChart3,
  LineChart,
  List,
  Tag,
} from "lucide-react";
import { FinPalLogo } from "@/components/finpal-logo";
import { useDashboard, rel, loanBalance, type Prestamo } from "@/lib/dashboard-context";
import {
  type ReportesBiProps,
  type ReportWidgetItem,
  type ReportWidgetKey,
  type EstadoFilter,
  type PeriodoFilter,
  REPORT_WIDGETS_CATALOG,
} from "./types";
import { useReportesData } from "./use-reportes-data";
import { exportarExcel, exportarCsv } from "./reportes-export";

// Widgets modulares
import { WidgetKpiResumen } from "./widgets/widget-kpi-resumen";
import { WidgetChartHistorico } from "./widgets/widget-chart-historico";
import { WidgetFlujoNeto } from "./widgets/widget-flujo-neto";
import { WidgetChartSalud } from "./widgets/widget-chart-salud";
import { WidgetTopDeudores } from "./widgets/widget-top-deudores";
import { WidgetLiquidezCuentas } from "./widgets/widget-liquidez-cuentas";
import { WidgetGastosCategoria } from "./widgets/widget-gastos-categoria";
import { WidgetIngresosVsGastos } from "./widgets/widget-ingresos-vs-gastos";

export type { ReportWidgetKey, ReportWidgetItem, ReportesBiProps };

const STORAGE_KEY = "finpal_reportes_widgets_v4";

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function getReportWidgetVisual(item: ReportWidgetItem): {
  icon: typeof BarChart3;
  colorClass: string;
} {
  if (item.id === "gastos_por_categoria") {
    return { icon: Tag, colorClass: "kpi-icon-rose" };
  }
  switch (item.category) {
    case "kpi":
      return { icon: BarChart3, colorClass: "kpi-icon-emerald" };
    case "grafico":
      return { icon: LineChart, colorClass: "kpi-icon-blue" };
    case "lista":
    default:
      return { icon: List, colorClass: "kpi-icon-violet" };
  }
}

export function ReportesBiDashboard({
  prestamos,
  pagos,
  cuentas,
  movimientos,
  contactos,
}: ReportesBiProps) {
  const { setSuccessNotice } = useDashboard();
  const mounted = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);

  // ─── Estado del Tablero de Widgets Personalizable Looker Studio ─────────
  const [widgets, setWidgets] = useState<ReportWidgetItem[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const catalogMap = new Map(REPORT_WIDGETS_CATALOG.map((cat) => [cat.id, cat]));
            const seen = new Set<ReportWidgetKey>();
            const hydrated: ReportWidgetItem[] = [];
            for (const item of parsed) {
              if (!item || typeof item !== "object") continue;
              const cat = catalogMap.get(item.id as ReportWidgetKey);
              if (!cat || seen.has(cat.id)) continue;
              seen.add(cat.id);
              hydrated.push({
                ...cat,
                visible: typeof item.visible === "boolean" ? item.visible : cat.visible,
              });
            }
            for (const cat of REPORT_WIDGETS_CATALOG) {
              if (!seen.has(cat.id)) hydrated.push(cat);
            }
            return hydrated;
          }
        }
      } catch {
        // ignore
      }
    }
    return REPORT_WIDGETS_CATALOG;
  });

  const [modalPersonalizar, setModalPersonalizar] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [activeMobileWidgetId, setActiveMobileWidgetId] = useState<ReportWidgetKey | null>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);
  const [draggedWidgetIndex, setDraggedWidgetIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [canDragIndex, setCanDragIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!exportMenuOpen && !activeMobileWidgetId) return;
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (exportMenuOpen && !exportMenuRef.current?.contains(target)) {
        setExportMenuOpen(false);
      }
      if (activeMobileWidgetId && !target.closest("[data-widget-card]")) {
        setActiveMobileWidgetId(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setExportMenuOpen(false);
        setActiveMobileWidgetId(null);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown, { passive: true });
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [exportMenuOpen, activeMobileWidgetId]);

  useEffect(() => {
    if (!modalPersonalizar) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalPersonalizar(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalPersonalizar]);

  const saveWidgets = useCallback((newWidgets: ReportWidgetItem[]) => {
    setWidgets(newWidgets);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newWidgets));
    } catch {
      // ignore
    }
  }, []);

  const visibleWidgets = useMemo(() => widgets.filter((w) => w.visible), [widgets]);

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
    if (draggedWidgetIndex === null || draggedWidgetIndex === targetIndex) {
      setDraggedWidgetIndex(null);
      setDragOverIndex(null);
      setCanDragIndex(null);
      return;
    }

    const visible = widgets.filter((w) => w.visible);
    const hidden = widgets.filter((w) => !w.visible);

    const newVisible = [...visible];
    const [moved] = newVisible.splice(draggedWidgetIndex, 1);
    newVisible.splice(targetIndex, 0, moved);

    saveWidgets([...newVisible, ...hidden]);
    setDraggedWidgetIndex(null);
    setDragOverIndex(null);
    setCanDragIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedWidgetIndex(null);
    setDragOverIndex(null);
    setCanDragIndex(null);
  };

  const moveWidget = (visibleIndex: number, direction: "up" | "down") => {
    const visible = widgets.filter((w) => w.visible);
    const hidden = widgets.filter((w) => !w.visible);
    const targetIndex = direction === "up" ? visibleIndex - 1 : visibleIndex + 1;
    if (targetIndex < 0 || targetIndex >= visible.length) return;

    const newVisible = [...visible];
    const [moved] = newVisible.splice(visibleIndex, 1);
    newVisible.splice(targetIndex, 0, moved);

    saveWidgets([...newVisible, ...hidden]);
  };

  const removeWidget = (id: ReportWidgetKey) => {
    const next = widgets.map((w) => (w.id === id ? { ...w, visible: false } : w));
    saveWidgets(next);
    setActiveMobileWidgetId(null);
    setSuccessNotice("Indicador ocultado del reporte");
  };

  // ─── Custom Hook para Datos, Cálculos y Slicers Analíticos ────────────────
  const {
    periodo,
    setPeriodo,
    estadoFilter,
    setEstadoFilter,
    contactoFilter,
    setContactoFilter,
    proyeccionMesOffset,
    setProyeccionMesOffset,
    filteredPrestamos,
    filteredPagos,
    filteredMovimientos,
    metrics,
    flujoNetoData,
    mesActualNombre,
    targetYear,
    timelineProyeccionMes,
    proyeccionSemestral,
    cobrosMensuales,
    portfolioHealth,
    topDebtors,
    liquidityByAccount,
    expensesByCategory,
    ingresosVsGastosMensuales,
  } = useReportesData({
    prestamos,
    pagos,
    cuentas,
    movimientos,
    contactos,
  });

  // ─── Exportaciones ────────────────────────────────────────────────────────
  const handleExportExcel = () => {
    exportarExcel({
      metrics,
      filteredPrestamos,
      filteredPagos,
      cuentas,
      filteredMovimientos,
      onSuccess: (msg) => setSuccessNotice(msg),
      onError: (msg) => setSuccessNotice(msg),
    });
  };

  const handleExportCsv = () => {
    const tableRecords = filteredPrestamos.map((p: Prestamo) => {
      const contactObj = rel(p.contactos);
      const balance = loanBalance(p);
      const principal = Number(p.monto_principal || 0);
      const pagado = Number(p.monto_capital_pagado || 0);
      const pct = principal > 0 ? Math.min(100, (pagado / principal) * 100) : 0;
      return {
        contactoNombre: contactObj?.nombre || "Sin contacto",
        nombre: p.nombre,
        principal,
        pagado,
        saldo: balance,
        pct: Number(pct.toFixed(1)),
        estado: p.estado,
        fechaInicio: p.fecha_inicio || p.created_at,
      };
    });

    exportarCsv({
      tableRecords,
      onSuccess: (msg) => setSuccessNotice(msg),
      onError: (msg) => setSuccessNotice(msg),
    });
  };

  // ─── Enrutamiento de Contenido por Widget ──────────────────────────────────
  const renderWidgetContent = (id: ReportWidgetKey) => {
    switch (id) {
      case "kpi_resumen":
        return <WidgetKpiResumen metrics={metrics} />;
      case "ingresos_vs_gastos":
        return (
          <WidgetIngresosVsGastos
            data={ingresosVsGastosMensuales}
            mounted={mounted}
          />
        );
      case "gastos_por_categoria":
        return (
          <WidgetGastosCategoria
            expensesByCategory={expensesByCategory}
            totalGastos={metrics.totalGastos}
          />
        );
      case "chart_historico":
        return (
          <WidgetChartHistorico
            cobrosMensuales={cobrosMensuales}
            mounted={mounted}
          />
        );
      case "flujo_neto_esperado":
        return (
          <WidgetFlujoNeto
            flujoNetoData={flujoNetoData}
            timelineProyeccionMes={timelineProyeccionMes}
            proyeccionSemestral={proyeccionSemestral}
            mesActualNombre={mesActualNombre}
            targetYear={targetYear}
            proyeccionMesOffset={proyeccionMesOffset}
            setProyeccionMesOffset={setProyeccionMesOffset}
            interesMensualEstimado={metrics.interesMensualEstimado}
            mounted={mounted}
          />
        );
      case "chart_salud":
        return (
          <WidgetChartSalud
            portfolioHealth={portfolioHealth}
            moraRate={metrics.moraRate}
            mounted={mounted}
          />
        );
      case "top_deudores":
        return (
          <WidgetTopDeudores
            topDebtors={topDebtors}
            totalSaldoPendiente={metrics.totalSaldoPendiente}
          />
        );
      case "liquidez_cuentas":
        return (
          <WidgetLiquidezCuentas
            liquidityByAccount={liquidityByAccount}
            totalLiquidez={metrics.totalLiquidez}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 pb-12 print:space-y-4 print:pb-0">
      {/* ─── Encabezado Ejecutivo Formal Exclusivo para PDF / Impresión ───────── */}
      <div className="hidden print:block mb-6 pb-4 border-b-2 border-slate-900">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FinPalLogo size={36} className="w-9 h-9" priority />
            <div>
              <div className="flex items-baseline tracking-tight font-heading text-xl">
                <span className="font-extrabold text-slate-900">Fin</span>
                <span className="font-extrabold text-primary">Pal</span>
              </div>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">
                Financial Management Protocol
              </p>
            </div>
          </div>
          <div className="text-right">
            <span className="inline-block px-2.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-800 border border-slate-300 uppercase tracking-wider">
              Informe Financiero Oficial
            </span>
            <p className="text-[11px] font-mono text-slate-600 mt-1" suppressHydrationWarning>
              Fecha: {new Date().toLocaleDateString("es-BO", { year: "numeric", month: "long", day: "numeric" })}
            </p>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-xs">
          <div>
            <h1 className="font-heading text-lg font-bold text-slate-900">
              Reporte Ejecutivo de Cartera, Rendimiento y Liquidez
            </h1>
            <p className="text-[11px] text-slate-600">
              Auditoría consolidada de activos, créditos activos y flujo de caja neto.
            </p>
          </div>
          <div className="text-right text-[11px] text-slate-600">
            <p><span className="font-semibold text-slate-800">Filtro temporal:</span> {periodo === "todo" ? "Histórico Total" : periodo.toUpperCase()}</p>
            <p><span className="font-semibold text-slate-800">Moneda Base:</span> BOB (Bolivianos)</p>
          </div>
        </div>
      </div>

      {/* ─── Encabezado Superior de Inteligencia de Negocios (BI) ───────── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-surface-container-high/60 print:hidden"
      >
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold badge-emerald">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Business Intelligence Lite</span>
            </span>
            <span className="text-xs text-on-surface-variant font-medium hidden sm:inline-block">
              · Sincronizado en tiempo real
            </span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-on-surface mt-1.5 tracking-tight">
            Reportes & Analítica Financiera
          </h1>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Métricas de cartera, rendimiento de intereses, liquidez en cuentas y proyecciones.
          </p>
        </div>

        {/* Action Buttons: solo Indicadores + menú Exportar en una sola línea */}
        <div className="flex items-center gap-2 shrink-0 flex-nowrap print:hidden">
          <button
            type="button"
            onClick={() => setModalPersonalizar(true)}
            className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl bg-surface-container-low text-on-surface hover:bg-surface-container text-xs font-semibold border border-surface-container-high/60 transition-colors cursor-pointer whitespace-nowrap"
            title="Configurar y añadir indicadores al reporte"
          >
            <SlidersHorizontal className="w-4 h-4 text-primary shrink-0" />
            <span>Indicadores</span>
            <span className="px-1.5 py-0.5 rounded-md bg-primary/10 text-primary text-[10px] font-bold tabular-nums leading-none">
              {visibleWidgets.length}/{widgets.length}
            </span>
          </button>

          <div ref={exportMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setExportMenuOpen((v) => !v)}
              aria-expanded={exportMenuOpen}
              aria-haspopup="menu"
              className="inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl bg-primary text-on-primary text-xs font-semibold shadow-xs hover:bg-primary-container transition-all cursor-pointer active:scale-[0.98] whitespace-nowrap"
              title="Exportar reporte"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>Exportar</span>
              <ChevronDown
                className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                  exportMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {exportMenuOpen && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 mt-1.5 w-48 rounded-2xl bg-surface-container-lowest border border-surface-container-high/80 shadow-xl p-1.5 z-40 space-y-0.5"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setExportMenuOpen(false);
                      handleExportExcel();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-on-surface hover:bg-surface-container-low transition-colors cursor-pointer"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Excel (.xlsx)</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setExportMenuOpen(false);
                      handleExportCsv();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-on-surface hover:bg-surface-container-low transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span>CSV (.csv)</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setExportMenuOpen(false);
                      window.print();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-on-surface hover:bg-surface-container-low transition-colors cursor-pointer"
                  >
                    <Printer className="w-4 h-4 text-primary shrink-0" />
                    <span>Imprimir / PDF</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* ─── Barra minimalista de filtros (estándar del sistema) ─────────── */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5 print:hidden">
        {/* Período en píldoras segmentadas */}
        <div className="grid grid-cols-4 sm:inline-flex items-center gap-1 bg-surface-container-low p-1 rounded-xl">
          {(
            [
              { id: "todo", label: "Todo" },
              { id: "anio", label: "Este año" },
              { id: "90d", label: "90 días" },
              { id: "30d", label: "30 días" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setPeriodo(t.id as PeriodoFilter)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer text-center ${
                periodo === t.id
                  ? "bg-primary text-on-primary shadow-xs"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Selects compactos + reset condicional */}
        <div className="flex items-center gap-2 w-full lg:w-auto">
          <select
            value={estadoFilter}
            onChange={(e) => setEstadoFilter(e.target.value as EstadoFilter)}
            aria-label="Filtrar por estado de cartera"
            className="h-9 flex-1 lg:flex-initial lg:w-44 pl-3 pr-8 rounded-xl bg-surface-container-lowest border border-surface-container-high/80 text-xs font-medium text-on-surface focus:outline-none focus:border-primary cursor-pointer"
          >
            <option className="bg-surface text-on-surface" value="todos">Estado: Todos</option>
            <option className="bg-surface text-on-surface" value="al_dia">Al día</option>
            <option className="bg-surface text-on-surface" value="atrasado">Atrasados</option>
            <option className="bg-surface text-on-surface" value="saldado">Saldados</option>
          </select>

          <select
            value={contactoFilter}
            onChange={(e) => setContactoFilter(e.target.value)}
            aria-label="Filtrar por contacto"
            className="h-9 flex-1 lg:flex-initial lg:w-44 pl-3 pr-8 rounded-xl bg-surface-container-lowest border border-surface-container-high/80 text-xs font-medium text-on-surface focus:outline-none focus:border-primary cursor-pointer"
          >
            <option className="bg-surface text-on-surface" value="todos">Contactos: Todos</option>
            {contactos.map((c) => (
              <option className="bg-surface text-on-surface" key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>

          {(periodo !== "todo" || estadoFilter !== "todos" || contactoFilter !== "todos") && (
            <button
              type="button"
              onClick={() => {
                setPeriodo("todo");
                setEstadoFilter("todos");
                setContactoFilter("todos");
              }}
              className="w-9 h-9 rounded-xl bg-surface-container-lowest border border-surface-container-high/80 hover:bg-surface-container text-on-surface-variant hover:text-primary flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              title="Limpiar filtros"
              aria-label="Limpiar filtros"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* ─── Lienzo Dinámico y Personalizable Estilo Looker Studio ───────── */}
      {visibleWidgets.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.28, delay: 0.08 }}
          className="bg-surface-container-lowest border-2 border-dashed border-surface-container-high rounded-3xl p-8 sm:p-12 text-center max-w-2xl mx-auto my-6 shadow-2xs"
        >
          <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4 ring-8 ring-primary/5">
            <LayoutGrid className="w-8 h-8" />
          </div>
          <h2 className="font-heading text-lg sm:text-xl font-bold text-on-surface">
            Tablero de Reportes en Blanco
          </h2>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-2 max-w-lg mx-auto leading-relaxed">
            Esta página viene vacía por defecto para que armes tu panel con total libertad, tipo Looker Studio. Elige únicamente los indicadores, gráficos y tablas que deseas monitorear. Tus preferencias se guardarán automáticamente en tu dispositivo.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
            <button
              type="button"
              onClick={() => setModalPersonalizar(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs sm:text-sm font-bold shadow-xs hover:bg-primary-container transition-all cursor-pointer active:scale-95"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Elegir widgets para ver</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const allWidgets = widgets.map((w) => ({ ...w, visible: true }));
                saveWidgets(allWidgets);
                setSuccessNotice("Se cargaron todos los widgets disponibles");
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-low text-on-surface hover:bg-surface-container text-xs sm:text-sm font-semibold border border-surface-container-high/60 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-on-surface-variant" />
              <span>Cargar todos los widgets</span>
            </button>
          </div>
        </motion.div>
      ) : (
        <div className="flex flex-col gap-5">
          {visibleWidgets.map((widget, vIndex) => (
            <motion.div
              key={widget.id}
              layout
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: Math.min(vIndex * 0.04, 0.25), ease: "easeOut" }}
              className="flex flex-col min-w-0"
            >
              <div
                data-widget-card={widget.id}
                draggable={canDragIndex === vIndex}
                onDragStart={(e) => handleDragStart(e, vIndex)}
                onDragOver={(e) => handleDragOver(e, vIndex)}
                onDrop={(e) => handleDrop(e, vIndex)}
                onDragEnd={handleDragEnd}
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest("a, button, input, select")) return;
                  setActiveMobileWidgetId((prev) => (prev === widget.id ? null : widget.id));
                }}
                className={`relative transition-all duration-200 group flex flex-col min-w-0 ${
                  draggedWidgetIndex === vIndex ? "opacity-45 scale-[0.99]" : "opacity-100"
                } ${
                  dragOverIndex === vIndex && draggedWidgetIndex !== vIndex
                    ? "ring-2 ring-primary/40 rounded-2xl p-0.5"
                    : activeMobileWidgetId === widget.id
                    ? "ring-2 ring-primary/35 rounded-2xl md:ring-0"
                    : ""
                }`}
              >
                {/* Píldora flotante: hover en desktop, clic/toque en el widget en móvil */}
                <div
                  className={`print:hidden flex absolute -top-3 left-1/2 -translate-x-1/2 z-10 items-center gap-0.5 h-6 px-1.5 rounded-full bg-surface-container-lowest/95 border border-surface-container-high shadow-sm text-on-surface-variant transition-opacity ${
                    activeMobileWidgetId === widget.id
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
                    aria-label={`Arrastrar ${widget.label}`}
                  >
                    <GripVertical className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveWidget(vIndex, "up")}
                    disabled={vIndex === 0}
                    className="inline-flex items-center justify-center w-5 h-5 rounded-full hover:bg-surface-container hover:text-on-surface disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer"
                    title="Mover arriba"
                    aria-label={`Mover ${widget.label} arriba`}
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveWidget(vIndex, "down")}
                    disabled={vIndex === visibleWidgets.length - 1}
                    className="inline-flex items-center justify-center w-5 h-5 rounded-full hover:bg-surface-container hover:text-on-surface disabled:opacity-25 disabled:pointer-events-none transition-colors cursor-pointer"
                    title="Mover abajo"
                    aria-label={`Mover ${widget.label} abajo`}
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-px h-3 bg-surface-container-high mx-0.5" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={() => removeWidget(widget.id)}
                    className="inline-flex items-center justify-center w-5 h-5 rounded-full hover:bg-rose-500/10 hover:text-rose-500 transition-colors cursor-pointer"
                    title="Ocultar del reporte"
                    aria-label={`Ocultar ${widget.label}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>

                {/* Render del contenido del widget */}
                <div className="flex-1 w-full min-w-0">
                  {renderWidgetContent(widget.id)}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* ─── Modal Selector Simplificado de Indicadores de Reportes ─── */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {modalPersonalizar && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="fixed inset-0 z-[60] bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
                onClick={() => setModalPersonalizar(false)}
              >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Indicadores de reportes"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
              className="bg-surface-container-lowest border-t sm:border border-surface-container-high/80 rounded-t-3xl sm:rounded-2xl max-w-md w-full p-4 sm:p-5 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-5 shadow-2xl space-y-3.5 max-h-[85dvh] flex flex-col will-change-transform"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Handle visual móvil */}
              <div className="flex justify-center sm:hidden -mt-1 -mb-1.5" aria-hidden="true">
                <span className="w-10 h-1 rounded-full bg-outline-variant/60" />
              </div>

              {/* Header */}
              <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-surface-container-low">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <SlidersHorizontal className="w-4 h-4" />
                  </span>
                  <h3 className="font-heading text-base font-bold text-on-surface truncate">
                    Indicadores
                  </h3>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-primary/10 text-primary tabular-nums shrink-0">
                    {visibleWidgets.length}/{widgets.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setModalPersonalizar(false)}
                  aria-label="Cerrar selector de indicadores"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Lista compacta de widgets */}
              <div className="space-y-1.5 overflow-y-auto overscroll-contain pr-0.5 flex-1">
                {widgets.map((item) => {
                  const visual = getReportWidgetVisual(item);
                  const ItemIcon = visual.icon;
                  const cleanLabel = item.label.replace(/^[^:]+:\s*/, "");
                  const toggleItem = () => {
                    saveWidgets(
                      widgets.map((w) =>
                        w.id === item.id ? { ...w, visible: !w.visible } : w
                      )
                    );
                  };

                  return (
                    <div
                      key={item.id}
                      onClick={toggleItem}
                      className={`p-2.5 sm:p-3 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer select-none ${
                        item.visible
                          ? "bg-surface-container-lowest border-surface-container-high/80 hover:border-primary/35 shadow-2xs"
                          : "bg-surface-container-low/40 border-dashed border-surface-container-high/60 opacity-70 hover:opacity-95"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <span
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${visual.colorClass}`}
                        >
                          <ItemIcon className="w-4 h-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="font-semibold text-xs sm:text-[13px] text-on-surface block truncate leading-snug">
                            {cleanLabel}
                          </span>
                          <span className="text-[11px] text-on-surface-variant block line-clamp-1 leading-snug">
                            {item.description}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={item.visible}
                        aria-label={`${item.visible ? "Ocultar" : "Mostrar"} ${cleanLabel}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleItem();
                        }}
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
                  );
                })}
              </div>

              {/* Pie simplificado */}
              <div className="pt-2.5 border-t border-surface-container-low flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => saveWidgets(widgets.map((w) => ({ ...w, visible: true })))}
                    className="h-7 px-2.5 rounded-full bg-surface-container-low hover:bg-primary/10 text-primary text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    Todos
                  </button>
                  <button
                    type="button"
                    onClick={() => saveWidgets(widgets.map((w) => ({ ...w, visible: false })))}
                    className="h-7 px-2.5 rounded-full bg-surface-container-low hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    Ocultar
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setModalPersonalizar(false)}
                  className="inline-flex items-center justify-center h-9 px-4 rounded-xl bg-primary text-on-primary text-xs font-semibold shadow-xs hover:bg-primary-container transition-colors cursor-pointer whitespace-nowrap"
                >
                  Listo
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body
        )}

      {/* ─── Pie de Reporte Formal para Impresión / PDF ───────── */}
      <div className="hidden print:block mt-8 pt-4 border-t-2 border-slate-300 text-[10px] text-slate-500">
        <div className="flex items-center justify-between">
          <span>FinPal Financial Ledger · Sistema Integral de Gestión de Cartera y Préstamos · Confidencial</span>
          <span>Página 1 · Informe Oficial Generado Electrónicamente</span>
        </div>
      </div>
    </div>
  );
}

export default ReportesBiDashboard;
