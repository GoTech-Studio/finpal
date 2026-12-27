import type {
  Prestamo,
  Pago,
  Cuenta,
  Movimiento,
  Contacto,
  Preferencias,
} from "@/lib/dashboard-context";

export interface ReportesBiProps {
  totals: {
    available: number;
    pending: number;
    collected: number;
    interest: number;
    expenses: number;
    incomes?: number;
    interestPaid?: number;
    lateCount: number;
    paidLoansCount: number;
    activeLoansCount: number;
  };
  prestamos: Prestamo[];
  pagos: Pago[];
  cuentas: Cuenta[];
  movimientos: Movimiento[];
  contactos: Contacto[];
  preferencias?: Preferencias;
}

export type PeriodoFilter = "todo" | "anio" | "90d" | "30d";
export type EstadoFilter = "todos" | "al_dia" | "atrasado" | "saldado";
export type ChartType = "area" | "bar";

export type ReportWidgetKey =
  | "kpi_resumen"
  | "ingresos_vs_gastos"
  | "gastos_por_categoria"
  | "liquidez_cuentas"
  | "chart_historico"
  | "flujo_neto_esperado"
  | "chart_salud"
  | "top_deudores";

export interface ReportWidgetItem {
  id: ReportWidgetKey;
  label: string;
  category: "kpi" | "grafico" | "lista";
  description: string;
  visible: boolean;
}

export const REPORT_WIDGETS_CATALOG: ReportWidgetItem[] = [
  {
    id: "kpi_resumen",
    label: "Resumen Financiero",
    category: "kpi",
    description: "Liquidez, balance neto, saldo por cobrar e intereses en 4 indicadores clave.",
    visible: true,
  },
  {
    id: "ingresos_vs_gastos",
    label: "Ingresos vs Gastos Mensuales",
    category: "grafico",
    description: "Comparativa de entradas y salidas en los últimos meses con balance neto.",
    visible: true,
  },
  {
    id: "gastos_por_categoria",
    label: "Gastos por Categoría",
    category: "lista",
    description: "Distribución de tus salidas por categoría con porcentaje y barra de proporción.",
    visible: true,
  },
  {
    id: "liquidez_cuentas",
    label: "Liquidez por Cuenta",
    category: "lista",
    description: "Ubicación del dinero disponible por bancos, billeteras móviles y efectivo.",
    visible: true,
  },
  {
    id: "chart_historico",
    label: "Evolución Histórica de Cobros",
    category: "grafico",
    description: "Capital amortizado e intereses cobrados mes a mes en área o barras.",
    visible: false,
  },
  {
    id: "flujo_neto_esperado",
    label: "Proyección de Cobros",
    category: "grafico",
    description: "Timeline diario del mes y proyección de los próximos 6 meses.",
    visible: false,
  },
  {
    id: "chart_salud",
    label: "Salud de Cartera",
    category: "grafico",
    description: "Porcentaje de cumplimiento y créditos al día, atrasados y saldados.",
    visible: false,
  },
  {
    id: "top_deudores",
    label: "Top 5 Deudores",
    category: "lista",
    description: "Concentración de saldo pendiente por contacto con desempate automático.",
    visible: false,
  },
];
