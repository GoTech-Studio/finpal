"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { SlidersHorizontal, Minus, Plus, Scale } from "lucide-react";
import {
  money,
  rel,
  useDashboard,
  type Movimiento,
  type Pago,
} from "@/lib/dashboard-context";
import { useEspacio } from "@/lib/espacio-context";
import { formatMonthYear, getLocalDateString } from "@/lib/format-date";

export type BudgetModelKey = "50_30_20" | "60_20_20" | "custom";
type BucketKey = "needs" | "wants" | "savings";

interface BucketPalette {
  strokeClass: string;
  dotClass: string;
  textClass: string;
}

interface BudgetModelConfig {
  id: BudgetModelKey;
  label: string;
  needs: number;
  wants: number;
  savings: number;
}

const BUDGET_MODELS: Record<BudgetModelKey, BudgetModelConfig> = {
  "50_30_20": {
    id: "50_30_20",
    label: "50/30/20",
    needs: 50,
    wants: 30,
    savings: 20,
  },
  "60_20_20": {
    id: "60_20_20",
    label: "60/20/20",
    needs: 60,
    wants: 20,
    savings: 20,
  },
  custom: {
    id: "custom",
    label: "Custom",
    needs: 50,
    wants: 25,
    savings: 25,
  },
};

const STORAGE_MODEL_KEY = "finpal_budget_rule_model";
const STORAGE_CUSTOM_KEY = "finpal_budget_rule_custom";

const OWN_CAPITAL_REGEX =
  /(aporte de capital|capital propio|devolucion de capital|reembolso de capital)/;

const OPERATING_EXPENSE_REGEX =
  /(operativo|negocio|impuestos?\s*\/\s*comisiones|comision bancaria|gasto operativo|gastos operativos)/;

const SAVINGS_REGEX =
  /(ahorro|inversion|fondo|plazo fijo|bolsa|acciones|cripto|dolar|dolares|reserva|emergencia|recapitalizacion|deposito a plazo|cdt|etf)/;

const WANTS_REGEX =
  /(ocio|diversion|entretenimiento|salida|salidas|fiesta|bar|cerveza|trago|restaurante|comida rapida|hamburguesa|pizza|cafe|cafeteria|delivery|pedidosya|rappi|uber eats|cine|pelicula|concierto|streaming|netflix|spotify|disney|hbo|youtube|juego|videojuego|ropa|vestimenta|zapato|zapatos|moda|viaje|vacacion|hotel|hobby|hobbies|regalo|gusto|antojo|compras|shopping|belleza|peluqueria|spa|gimnasio|gym|suscripcion)/;

const DONUT_SIZE = 180;
const DONUT_CENTER = DONUT_SIZE / 2;
const DONUT_RADIUS = 70;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

const BUCKET_COLORS: Record<BucketKey, BucketPalette> = {
  needs: {
    strokeClass: "text-sky-500 dark:text-sky-400",
    dotClass: "bg-sky-500",
    textClass: "text-sky-600 dark:text-sky-400",
  },
  wants: {
    strokeClass: "text-violet-500 dark:text-violet-400",
    dotClass: "bg-violet-500",
    textClass: "text-violet-600 dark:text-violet-400",
  },
  savings: {
    strokeClass: "text-emerald-500 dark:text-emerald-400",
    dotClass: "bg-emerald-500",
    textClass: "text-emerald-600 dark:text-emerald-400",
  },
};

const ALERT_PALETTES = {
  rose: {
    strokeClass: "text-rose-500 dark:text-rose-400",
    dotClass: "bg-rose-500",
    textClass: "text-rose-600 dark:text-rose-400",
  },
  orange: {
    strokeClass: "text-orange-500 dark:text-orange-400",
    dotClass: "bg-orange-500",
    textClass: "text-orange-600 dark:text-orange-400",
  },
} satisfies Record<string, BucketPalette>;

const CUSTOM_PRESETS = [
  { needs: 70, wants: 20, savings: 10 },
  { needs: 50, wants: 20, savings: 30 },
  { needs: 40, wants: 30, savings: 30 },
] as const;

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function readSavedCustomRule(): { needs: number; wants: number } {
  if (typeof window === "undefined") return { needs: 50, wants: 25 };
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_KEY);
    if (!raw) return { needs: 50, wants: 25 };
    const parsed = JSON.parse(raw) as { needs?: unknown; wants?: unknown };
    const needs = Number(parsed?.needs);
    const wants = Number(parsed?.wants);
    if (
      Number.isFinite(needs) &&
      Number.isFinite(wants) &&
      needs >= 30 &&
      needs <= 80 &&
      wants >= 5 &&
      wants <= 50 &&
      needs + wants <= 95
    ) {
      return { needs: Math.round(needs), wants: Math.round(wants) };
    }
  } catch {
    // Ignorar localStorage inválido
  }
  return { needs: 50, wants: 25 };
}

function saveCustomRule(needs: number, wants: number) {
  try {
    localStorage.setItem(STORAGE_CUSTOM_KEY, JSON.stringify({ needs, wants }));
  } catch {
    // Ignorar errores de almacenamiento
  }
}

export interface BudgetRuleWidgetProps {
  movimientos: Movimiento[];
  pagos?: Pago[];
  zonaHoraria?: string;
  className?: string;
  compact?: boolean;
}

export function BudgetRuleWidget({
  movimientos,
  pagos: propsPagos,
  zonaHoraria,
  className = "",
}: BudgetRuleWidgetProps) {
  const { pagos: contextPagos, openModal } = useDashboard();
  const { zonaHoraria: contextZonaHoraria } = useEspacio();
  const activeZonaHoraria = zonaHoraria || contextZonaHoraria || "America/La_Paz";

  const allPagos = useMemo(
    () => propsPagos ?? contextPagos ?? [],
    [propsPagos, contextPagos]
  );

  const [now] = useState(() => new Date());

  const [modelKey, setModelKey] = useState<BudgetModelKey>(() => {
    if (typeof window === "undefined") return "50_30_20";
    try {
      const saved = localStorage.getItem(STORAGE_MODEL_KEY) as BudgetModelKey | null;
      return saved && BUDGET_MODELS[saved] ? saved : "50_30_20";
    } catch {
      return "50_30_20";
    }
  });

  const [customRule, setCustomRule] = useState<{ needs: number; wants: number }>(
    () => readSavedCustomRule()
  );
  const [showCustomSliders, setShowCustomSliders] = useState(false);
  const [activeBucket, setActiveBucket] = useState<BucketKey | null>(null);

  const customSavings = Math.max(0, 100 - customRule.needs - customRule.wants);

  const currentConfig: BudgetModelConfig = useMemo(() => {
    if (modelKey === "custom") {
      return {
        id: "custom",
        label: "Custom",
        needs: customRule.needs,
        wants: customRule.wants,
        savings: customSavings,
      };
    }
    return BUDGET_MODELS[modelKey];
  }, [modelKey, customRule.needs, customRule.wants, customSavings]);

  const handleSelectModel = (key: BudgetModelKey) => {
    setModelKey(key);
    if (key === "custom") {
      setShowCustomSliders((prev) => (modelKey === "custom" ? !prev : true));
    } else {
      setShowCustomSliders(false);
    }
    try {
      localStorage.setItem(STORAGE_MODEL_KEY, key);
    } catch {
      // Ignorar errores de almacenamiento
    }
  };

  const applyCustomValues = (nextNeeds: number, nextWants: number) => {
    setCustomRule({ needs: nextNeeds, wants: nextWants });
    saveCustomRule(nextNeeds, nextWants);
  };

  const stepNeeds = (delta: number) => {
    const nextNeeds = Math.min(80, Math.max(30, customRule.needs + delta));
    const nextWants =
      nextNeeds + customRule.wants > 95
        ? Math.max(5, 95 - nextNeeds)
        : customRule.wants;
    applyCustomValues(nextNeeds, nextWants);
  };

  const stepWants = (delta: number) => {
    const maxWants = Math.min(50, 95 - customRule.needs);
    const nextWants = Math.min(maxWants, Math.max(5, customRule.wants + delta));
    applyCustomValues(customRule.needs, nextWants);
  };

  const stepSavings = (delta: number) => {
    if (delta > 0) {
      if (customSavings >= 65) return;
      if (customRule.wants > 5) {
        applyCustomValues(customRule.needs, customRule.wants - 5);
      } else if (customRule.needs > 30) {
        applyCustomValues(customRule.needs - 5, customRule.wants);
      }
    } else if (delta < 0) {
      if (customSavings <= 5) return;
      if (customRule.wants < 50) {
        applyCustomValues(customRule.needs, customRule.wants + 5);
      } else if (customRule.needs < 80) {
        applyCustomValues(customRule.needs + 5, customRule.wants);
      }
    }
  };

  const todayStr = useMemo(
    () => getLocalDateString(now, activeZonaHoraria),
    [now, activeZonaHoraria]
  );
  const currentYearMonth = todayStr.slice(0, 7);
  const mesNombre = useMemo(() => formatMonthYear(currentYearMonth), [currentYearMonth]);

  const movimientosMes = useMemo(
    () => movimientos.filter((m) => (m.ocurrido_en || "").slice(0, 7) === currentYearMonth),
    [movimientos, currentYearMonth]
  );

  const pagosMes = useMemo(
    () => allPagos.filter((p) => (p.recibido_en || "").slice(0, 7) === currentYearMonth),
    [allPagos, currentYearMonth]
  );

  const analytics = useMemo(() => {
    let ingresosMovimientos = 0;
    let gastoNecesidades = 0;
    let gastoOcio = 0;
    let ahorroAportado = 0;

    for (const m of movimientosMes) {
      const monto = Number(m.monto) || 0;
      if (monto <= 0) continue;

      const catName = rel(m.categorias)?.nombre ?? "";
      const normalized = normalizeText(`${catName} ${m.descripcion || ""}`);

      if (m.tipo === "ingreso") {
        // Excluir capital propio (aportes o devoluciones de capital) para no inflar cupos
        if (OWN_CAPITAL_REGEX.test(normalized)) continue;
        ingresosMovimientos += monto;
        continue;
      }

      if (m.tipo === "gasto") {
        // Excluir gastos operativos / de negocio para no inflar Necesidades
        if (OPERATING_EXPENSE_REGEX.test(normalized)) continue;
        if (SAVINGS_REGEX.test(normalized)) {
          ahorroAportado += monto;
        } else if (WANTS_REGEX.test(normalized)) {
          gastoOcio += monto;
        } else {
          gastoNecesidades += monto;
        }
      }
    }

    let interesesCobrados = 0;
    for (const p of pagosMes) {
      const interes = Number(p.monto_interes) || 0;
      if (interes > 0) interesesCobrados += interes;
    }

    const ingresosTotal = ingresosMovimientos + interesesCobrados;
    const gastosConsumo = gastoNecesidades + gastoOcio;
    const totalSalidas = gastosConsumo + ahorroAportado;

    const hasIncome = ingresosTotal > 0;
    const hasData = hasIncome || totalSalidas > 0;

    const cupoNeeds = hasIncome ? (ingresosTotal * currentConfig.needs) / 100 : 0;
    const cupoWants = hasIncome ? (ingresosTotal * currentConfig.wants) / 100 : 0;
    const metaSavings = hasIncome ? (ingresosTotal * currentConfig.savings) / 100 : 0;

    const restanteTotal = hasIncome ? Math.max(0, ingresosTotal - gastosConsumo) : 0;
    const ahorroReal = restanteTotal;
    const deficit = hasIncome ? Math.max(0, gastosConsumo - ingresosTotal) : 0;
    const isExceeded = deficit > 0;

    // Porcentajes reales sobre ingresos (pueden superar 100% si gastas más de lo que entra)
    let pctNeeds = 0;
    let pctWants = 0;
    let pctSavings = 0;

    // Porciones de la dona SVG (siempre suman 100%)
    let donutPctNeeds = 0;
    let donutPctWants = 0;
    let donutPctSavings = 0;

    if (hasIncome) {
      pctNeeds = Math.round((gastoNecesidades / ingresosTotal) * 100);
      pctWants = Math.round((gastoOcio / ingresosTotal) * 100);

      if (!isExceeded) {
        pctSavings = Math.max(0, 100 - pctNeeds - pctWants);
        donutPctNeeds = pctNeeds;
        donutPctWants = pctWants;
        donutPctSavings = pctSavings;
      } else {
        pctSavings = 0;
        donutPctNeeds =
          gastosConsumo > 0 ? Math.round((gastoNecesidades / gastosConsumo) * 100) : 0;
        donutPctWants = gastosConsumo > 0 ? 100 - donutPctNeeds : 0;
        donutPctSavings = 0;
      }
    } else if (totalSalidas > 0) {
      pctNeeds = Math.round((gastoNecesidades / totalSalidas) * 100);
      pctWants = Math.round((gastoOcio / totalSalidas) * 100);
      pctSavings = Math.max(0, 100 - pctNeeds - pctWants);
      donutPctNeeds = pctNeeds;
      donutPctWants = pctWants;
      donutPctSavings = pctSavings;
    }

    return {
      ingresosMovimientos,
      interesesCobrados,
      ingresosTotal,
      gastoNecesidades,
      gastoOcio,
      ahorroAportado,
      totalSalidas,
      hasIncome,
      hasData,
      cupoNeeds,
      cupoWants,
      metaSavings,
      restanteTotal,
      ahorroReal,
      deficit,
      isExceeded,
      pctNeeds,
      pctWants,
      pctSavings,
      donutPctNeeds,
      donutPctWants,
      donutPctSavings,
    };
  }, [movimientosMes, pagosMes, currentConfig]);

  const savingsMet =
    analytics.hasIncome &&
    analytics.ahorroReal >= analytics.metaSavings &&
    analytics.ahorroReal > 0;

  const bucketItems = useMemo(() => {
    const needsExceeded =
      analytics.hasIncome && analytics.gastoNecesidades > analytics.cupoNeeds;
    const wantsExceeded =
      analytics.hasIncome && analytics.gastoOcio > analytics.cupoWants;

    const needsRawDiff = analytics.cupoNeeds - analytics.gastoNecesidades;
    const wantsRawDiff = analytics.cupoWants - analytics.gastoOcio;

    const needsAvailable =
      needsRawDiff > 0 ? Math.min(needsRawDiff, analytics.restanteTotal) : 0;
    const wantsAvailable =
      wantsRawDiff > 0 ? Math.min(wantsRawDiff, analytics.restanteTotal) : 0;

    const needsColor = needsExceeded ? ALERT_PALETTES.rose : BUCKET_COLORS.needs;
    const wantsColor = wantsExceeded
      ? needsExceeded
        ? ALERT_PALETTES.orange
        : ALERT_PALETTES.rose
      : BUCKET_COLORS.wants;

    const items: Array<{
      key: BucketKey;
      label: string;
      targetLabel: string;
      amount: number;
      pct: number;
      donutPct: number;
      limitAmount: number;
      overAmount: number;
      disponibleReal: number;
      cappedByTotal: boolean;
      noBalanceLeft: boolean;
      isExceeded: boolean;
      isMet: boolean;
      color: BucketPalette;
    }> = [
      {
        key: "needs",
        label: "Necesidades",
        targetLabel: `Máx. ${currentConfig.needs}%`,
        amount: analytics.gastoNecesidades,
        pct: analytics.pctNeeds,
        donutPct: analytics.donutPctNeeds,
        limitAmount: analytics.cupoNeeds,
        overAmount: needsExceeded ? analytics.gastoNecesidades - analytics.cupoNeeds : 0,
        disponibleReal: needsAvailable,
        cappedByTotal:
          !needsExceeded &&
          analytics.restanteTotal > 0 &&
          needsAvailable < needsRawDiff,
        noBalanceLeft:
          !needsExceeded && (analytics.isExceeded || analytics.restanteTotal <= 0),
        isExceeded: needsExceeded,
        isMet: false,
        color: needsColor,
      },
      {
        key: "wants",
        label: "Ocio",
        targetLabel: `Máx. ${currentConfig.wants}%`,
        amount: analytics.gastoOcio,
        pct: analytics.pctWants,
        donutPct: analytics.donutPctWants,
        limitAmount: analytics.cupoWants,
        overAmount: wantsExceeded ? analytics.gastoOcio - analytics.cupoWants : 0,
        disponibleReal: wantsAvailable,
        cappedByTotal:
          !wantsExceeded &&
          analytics.restanteTotal > 0 &&
          wantsAvailable < wantsRawDiff,
        noBalanceLeft:
          !wantsExceeded && (analytics.isExceeded || analytics.restanteTotal <= 0),
        isExceeded: wantsExceeded,
        isMet: false,
        color: wantsColor,
      },
      {
        key: "savings",
        label: "Ahorro",
        targetLabel: `Meta ${currentConfig.savings}%`,
        amount: analytics.hasIncome ? analytics.ahorroReal : analytics.ahorroAportado,
        pct: analytics.pctSavings,
        donutPct: analytics.donutPctSavings,
        limitAmount: analytics.metaSavings,
        overAmount: 0,
        disponibleReal: Math.max(0, analytics.metaSavings - analytics.ahorroReal),
        cappedByTotal: false,
        noBalanceLeft: false,
        isExceeded: false,
        isMet: savingsMet,
        color: BUCKET_COLORS.savings,
      },
    ];
    return items;
  }, [analytics, currentConfig, savingsMet]);

  const donutArcs = useMemo(() => {
    const visible = bucketItems.filter((item) => item.donutPct > 0);
    const gap = visible.length > 1 ? 3 : 0;

    return visible.reduce<
      Array<{
        key: BucketKey;
        label: string;
        strokeClass: string;
        dashLength: number;
        dashOffset: number;
        cumulative: number;
      }>
    >((acc, item) => {
      const prevCumulative = acc.length > 0 ? acc[acc.length - 1].cumulative : 0;
      const rawLength = (item.donutPct / 100) * DONUT_CIRCUMFERENCE;
      const dashLength = Math.max(0, rawLength - gap);
      const dashOffset = -(prevCumulative + gap / 2);

      return [
        ...acc,
        {
          key: item.key,
          label: item.label,
          strokeClass: item.color.strokeClass,
          dashLength,
          dashOffset,
          cumulative: prevCumulative + rawLength,
        },
      ];
    }, []);
  }, [bucketItems]);

  const activeItem = useMemo(
    () => (activeBucket ? bucketItems.find((b) => b.key === activeBucket) ?? null : null),
    [activeBucket, bucketItems]
  );

  const toggleBucket = (key: BucketKey) => {
    setActiveBucket((prev) => (prev === key ? null : key));
  };

  return (
    <section
      className={`bg-surface-container-lowest border border-surface-container-high/80 rounded-2xl shadow-xs overflow-hidden ${className}`}
    >
      {/* Cabecera tintada coherente con el resto del dashboard */}
      <div className="px-4 py-3 bg-gradient-to-r from-teal-500/[0.08] via-teal-500/[0.02] to-transparent border-b border-surface-container-low flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-xl kpi-icon-teal flex items-center justify-center shrink-0">
            <Scale className="w-4 h-4" />
          </span>
          <div className="flex items-baseline gap-1.5 flex-wrap min-w-0">
            <h2 className="font-heading text-sm sm:text-base font-bold text-on-surface tracking-tight leading-tight">
              Regla {currentConfig.needs}/{currentConfig.wants}/{currentConfig.savings}
            </h2>
            <span className="text-xs text-outline">· {mesNombre}</span>
          </div>
        </div>

        <div className="inline-flex items-center p-0.5 rounded-xl bg-surface-container-low border border-surface-container-high/60 text-[11px] font-semibold self-start sm:self-auto shrink-0">
          {(["50_30_20", "60_20_20", "custom"] as const).map((key) => {
            const active = modelKey === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleSelectModel(key)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? "bg-surface-container-lowest text-primary shadow-2xs font-bold"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
                aria-pressed={active}
              >
                {key === "custom" && <SlidersHorizontal className="w-3 h-3 shrink-0" />}
                <span>{BUDGET_MODELS[key].label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4">

      {/* Editor compacto con steppers modernos para Custom */}
      <AnimatePresence initial={false}>
        {modelKey === "custom" && showCustomSliders && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="py-3 border-y border-surface-container-low space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(
                  [
                    {
                      key: "needs" as const,
                      label: "Necesidades",
                      value: customRule.needs,
                      canDec: customRule.needs > 30,
                      canInc: customRule.needs < 80,
                      onDec: () => stepNeeds(-5),
                      onInc: () => stepNeeds(5),
                    },
                    {
                      key: "wants" as const,
                      label: "Ocio",
                      value: customRule.wants,
                      canDec: customRule.wants > 5,
                      canInc: customRule.wants < Math.min(50, 95 - customRule.needs),
                      onDec: () => stepWants(-5),
                      onInc: () => stepWants(5),
                    },
                    {
                      key: "savings" as const,
                      label: "Ahorro",
                      value: customSavings,
                      canDec: customSavings > 5,
                      canInc: customSavings < 65,
                      onDec: () => stepSavings(-5),
                      onInc: () => stepSavings(5),
                    },
                  ] as const
                ).map((ctrl) => (
                  <div
                    key={ctrl.key}
                    className="rounded-xl bg-surface-container-low/70 border border-surface-container-high/70 px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-on-surface min-w-0 truncate">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${BUCKET_COLORS[ctrl.key].dotClass}`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{ctrl.label}</span>
                    </span>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={ctrl.onDec}
                        disabled={!ctrl.canDec}
                        aria-label={`Reducir ${ctrl.label}`}
                        className="w-7 h-7 rounded-lg bg-surface-container-lowest border border-surface-container-high/80 hover:border-primary/40 text-on-surface flex items-center justify-center transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-mono text-xs font-bold text-on-surface tabular-nums w-9 text-center">
                        {ctrl.value}%
                      </span>
                      <button
                        type="button"
                        onClick={ctrl.onInc}
                        disabled={!ctrl.canInc}
                        aria-label={`Aumentar ${ctrl.label}`}
                        className="w-7 h-7 rounded-lg bg-surface-container-lowest border border-surface-container-high/80 hover:border-primary/40 text-on-surface flex items-center justify-center transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px]">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-outline">Atajos:</span>
                  {CUSTOM_PRESETS.map((preset) => {
                    const isSelected =
                      customRule.needs === preset.needs &&
                      customRule.wants === preset.wants;
                    return (
                      <button
                        key={`${preset.needs}-${preset.wants}-${preset.savings}`}
                        type="button"
                        onClick={() => applyCustomValues(preset.needs, preset.wants)}
                        className={`px-2 py-0.5 rounded-full font-mono font-semibold transition-colors cursor-pointer border ${
                          isSelected
                            ? "bg-primary/10 text-primary border-primary/30"
                            : "bg-surface-container-low/60 text-on-surface-variant border-surface-container-high/60 hover:text-on-surface hover:border-surface-container-high"
                        }`}
                      >
                        {preset.needs}/{preset.wants}/{preset.savings}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setShowCustomSliders(false)}
                  className="text-primary font-semibold hover:underline cursor-pointer shrink-0"
                >
                  Listo
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Estado vacío con dona fantasma */}
      {!analytics.hasData ? (
        <div className="flex flex-col sm:flex-row items-center gap-5 py-2">
          <div className="w-28 h-28 shrink-0 relative flex items-center justify-center">
            <svg viewBox={`0 0 ${DONUT_SIZE} ${DONUT_SIZE}`} className="w-full h-full" aria-hidden="true">
              <circle
                cx={DONUT_CENTER}
                cy={DONUT_CENTER}
                r={DONUT_RADIUS}
                fill="none"
                stroke="currentColor"
                strokeWidth={18}
                className="text-surface-container-high/70"
              />
            </svg>
            <span className="absolute text-[10px] font-medium text-outline uppercase tracking-wider">
              Sin datos
            </span>
          </div>
          <div className="space-y-1.5 text-center sm:text-left">
            <p className="text-sm font-semibold text-on-surface">
              Sin movimientos en {mesNombre}
            </p>
            <p className="text-xs text-on-surface-variant max-w-sm leading-relaxed">
              Este gráfico se llena automáticamente con tus ingresos reales, intereses cobrados y gastos del mes.
            </p>
            <button
              type="button"
              onClick={() => openModal("movement", { movementType: "ingreso" })}
              className="text-xs text-primary font-semibold hover:underline cursor-pointer pt-0.5 inline-block"
            >
              Registrar ingreso
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-8">
          {/* Dona circular SVG interactiva */}
          <div
            className="w-40 h-40 sm:w-44 sm:h-44 mx-auto sm:mx-0 shrink-0 relative"
            onMouseLeave={() => setActiveBucket(null)}
          >
            <svg
              viewBox={`0 0 ${DONUT_SIZE} ${DONUT_SIZE}`}
              className="w-full h-full overflow-visible"
              role="img"
              aria-label={`Distribución del mes: ${analytics.pctNeeds}% necesidades, ${analytics.pctWants}% ocio, ${analytics.pctSavings}% ahorro`}
            >
              <g transform={`rotate(-90 ${DONUT_CENTER} ${DONUT_CENTER})`}>
                <circle
                  cx={DONUT_CENTER}
                  cy={DONUT_CENTER}
                  r={DONUT_RADIUS}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={18}
                  className="text-surface-container-low"
                />
                {donutArcs.map((arc) => {
                  const isActive = activeBucket === arc.key;
                  const isDimmed = activeBucket !== null && !isActive;
                  return (
                    <circle
                      key={arc.key}
                      cx={DONUT_CENTER}
                      cy={DONUT_CENTER}
                      r={DONUT_RADIUS}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={isActive ? 21 : 18}
                      strokeLinecap="butt"
                      strokeDasharray={`${arc.dashLength} ${DONUT_CIRCUMFERENCE}`}
                      strokeDashoffset={arc.dashOffset}
                      className={`cursor-pointer transition-all duration-200 ${arc.strokeClass} ${
                        isDimmed ? "opacity-35" : "opacity-100"
                      }`}
                      onMouseEnter={() => setActiveBucket(arc.key)}
                      onClick={() => toggleBucket(arc.key)}
                    />
                  );
                })}
              </g>
            </svg>

            {/* Centro de la dona */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-5 pointer-events-none select-none">
              {activeItem ? (
                <>
                  <span
                    className={`font-heading text-2xl font-extrabold tabular-nums leading-none ${activeItem.color.textClass}`}
                  >
                    {activeItem.pct}%
                  </span>
                  <span className="text-[11px] font-semibold text-on-surface mt-1 truncate max-w-full">
                    {activeItem.label}
                  </span>
                  <span className="text-[10px] font-mono text-on-surface-variant tabular-nums truncate max-w-full mt-0.5">
                    {money(activeItem.amount)}
                  </span>
                </>
              ) : analytics.hasIncome ? (
                analytics.isExceeded ? (
                  <>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-rose-500">
                      Déficit
                    </span>
                    <span className="font-heading text-base sm:text-lg font-extrabold text-rose-600 dark:text-rose-400 tabular-nums leading-tight truncate max-w-full mt-0.5">
                      −{money(analytics.deficit)}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-outline">
                      Ingresos
                    </span>
                    <span className="font-heading text-base sm:text-lg font-extrabold text-on-surface tabular-nums leading-tight truncate max-w-full mt-0.5">
                      {money(analytics.ingresosTotal)}
                    </span>
                    {analytics.interesesCobrados > 0 && (
                      <span className="text-[10px] text-outline truncate max-w-full mt-0.5">
                        {analytics.ingresosMovimientos > 0 ? "incl. intereses" : "intereses"}
                      </span>
                    )}
                  </>
                )
              ) : (
                <>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-outline">
                    Gastos
                  </span>
                  <span className="font-heading text-base sm:text-lg font-extrabold text-on-surface tabular-nums leading-tight truncate max-w-full mt-0.5">
                    {money(analytics.totalSalidas)}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Lista limpia de 3 filas sincronizada con la dona */}
          <div className="flex-1 min-w-0 divide-y divide-surface-container-low">
            {bucketItems.map((item) => {
              const isActive = activeBucket === item.key;

              return (
                <div
                  key={item.key}
                  onMouseEnter={() => setActiveBucket(item.key)}
                  onMouseLeave={() => setActiveBucket(null)}
                  onClick={() => toggleBucket(item.key)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleBucket(item.key);
                    }
                  }}
                  className={`py-3 px-2.5 -mx-2.5 rounded-xl transition-colors cursor-pointer space-y-1 ${
                    isActive
                      ? "bg-surface-container-low/75"
                      : "hover:bg-surface-container-low/50"
                  }`}
                >
                  {/* Línea 1: color + nombre + objetivo vs monto + % real */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 ${item.color.dotClass}`}
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-on-surface truncate">
                        {item.label}
                      </span>
                      <span className="text-[11px] text-outline whitespace-nowrap shrink-0">
                        {item.targetLabel}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-2 shrink-0 tabular-nums">
                      <span className="font-heading text-sm sm:text-base font-bold text-on-surface">
                        {money(item.amount)}
                      </span>
                      <span
                        className={`font-mono text-xs font-semibold min-w-[2.5rem] text-right ${
                          item.isExceeded
                            ? item.color.textClass
                            : "text-on-surface-variant"
                        }`}
                      >
                        {item.pct}%
                      </span>
                    </div>
                  </div>

                  {/* Línea 2: explicación directa en lenguaje humano */}
                  <p className="text-xs text-on-surface-variant pl-[18px] tabular-nums leading-snug">
                    {!analytics.hasIncome ? (
                      <>Representa el {item.pct}% de tus gastos del mes</>
                    ) : item.key === "savings" ? (
                      <>
                        Meta {money(item.limitAmount)} ·{" "}
                        {item.isMet ? (
                          <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                            Cumplida
                          </span>
                        ) : item.amount > 0 ? (
                          <span>Te faltan {money(item.disponibleReal)}</span>
                        ) : (
                          <span className="text-rose-600 dark:text-rose-400 font-medium">
                            Sin ahorro este mes
                          </span>
                        )}
                      </>
                    ) : (
                      <>
                        Límite {money(item.limitAmount)} ·{" "}
                        {item.isExceeded ? (
                          <span className={`${item.color.textClass} font-medium`}>
                            Te pasaste {money(item.overAmount)}
                          </span>
                        ) : item.noBalanceLeft ? (
                          <span className="text-rose-600 dark:text-rose-400 font-medium">
                            Sin saldo disponible este mes
                          </span>
                        ) : item.cappedByTotal ? (
                          <span>Te quedan {money(item.disponibleReal)} disponibles</span>
                        ) : (
                          <span>Te quedan {money(item.disponibleReal)}</span>
                        )}
                      </>
                    )}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Aviso sutil condicional */}
      {analytics.hasData && !analytics.hasIncome ? (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-surface-container-low text-xs text-on-surface-variant">
          <span>
            Sin ingresos registrados este mes — registra uno para calcular tus límites.
          </span>
          <button
            type="button"
            onClick={() => openModal("movement", { movementType: "ingreso" })}
            className="text-primary font-semibold hover:underline cursor-pointer shrink-0"
          >
            Registrar ingreso
          </button>
        </div>
      ) : analytics.isExceeded ? (
        <p className="text-xs text-rose-600 dark:text-rose-400 pt-3 border-t border-surface-container-low tabular-nums">
          Tus gastos superan tus ingresos del mes por {money(analytics.deficit)}.
        </p>
      ) : null}
      </div>
    </section>
  );
}
