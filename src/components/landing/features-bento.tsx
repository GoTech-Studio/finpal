import {
  BadgePercent,
  Check,
  FolderOpen,
  Laptop,
  ReceiptText,
  ShieldCheck,
  UserCheck,
  Wallet,
} from "lucide-react";
import { ContactAvatar } from "@/components/contact-avatar";

const trustItems = [
  { icon: Check, label: "100% libre de suscripciones" },
  { icon: ShieldCheck, label: "Cifrado AES-256 en servidor" },
  { icon: Laptop, label: "PC, tablet y móvil en la nube" },
  { icon: FolderOpen, label: "Carteras multi-espacio" },
];

export function FeaturesBento() {
  return (
    <section className="w-full py-16 sm:py-24 bg-surface">
      <div id="alcance" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 scroll-mt-[100px]">
        {/* Encabezado centrado */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <p className="font-mono text-primary font-semibold text-xs uppercase tracking-widest leading-none">
            Funciones clave
          </p>
          <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-on-surface mt-2.5 tracking-tight text-balance">
            Todo lo que necesitas, sin ruido
          </h2>
          <p className="text-sm sm:text-base text-on-surface-variant mt-2.5 leading-relaxed">
            Diseñado para gestionar préstamos, cobros y saldos reales con la claridad de un libro mayor moderno.
          </p>
        </div>

        {/* Bento Grid asimétrico (12 columnas en desktop) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-5">
          {/* Card 1: Préstamos y Ventas a Crédito (7 cols) */}
          <article className="group lg:col-span-7 bg-surface-container-lowest p-6 sm:p-7 rounded-3xl border border-surface-container-high/80 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/[0.05] transition-all duration-200 flex flex-col justify-between gap-6">
            <div>
              <div className="mb-3 flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 shrink-0 rounded-xl bg-primary/10 text-primary border border-primary/15 flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-colors">
                  <BadgePercent className="w-5 h-5" />
                </div>
                <h3 className="font-heading text-base sm:text-lg font-bold text-on-surface tracking-tight leading-snug">
                  Préstamos y Ventas a Crédito
                </h3>
              </div>

              <p className="text-sm text-on-surface-variant leading-relaxed max-w-lg">
                Registra dinero prestado o ventas en cuotas sin descontar de tus cuentas, con o sin interés.
              </p>
            </div>

            {/* Micro-UI serena: dos modalidades */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-surface-container-low/60 border border-surface-container-high/60 px-4 py-3 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                  <p className="text-xs font-semibold text-on-surface truncate">
                    Préstamo con interés
                  </p>
                </div>
                <p className="mt-1 pl-4 text-xs text-on-surface-variant truncate">
                  Descuenta saldo de tu cuenta
                </p>
              </div>

              <div className="rounded-2xl bg-surface-container-low/60 border border-surface-container-high/60 px-4 py-3 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                  <p className="text-xs font-semibold text-on-surface truncate">
                    Venta a crédito
                  </p>
                </div>
                <p className="mt-1 pl-4 text-xs text-on-surface-variant truncate">
                  En cuotas, sin tocar tus cuentas
                </p>
              </div>
            </div>
          </article>

          {/* Card 2: Cuentas y Espacios (5 cols) */}
          <article className="group lg:col-span-5 bg-surface-container-lowest p-6 sm:p-7 rounded-3xl border border-surface-container-high/80 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/[0.05] transition-all duration-200 flex flex-col justify-between gap-6">
            <div>
              <div className="mb-3 flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 shrink-0 rounded-xl bg-primary/10 text-primary border border-primary/15 flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-colors">
                  <Wallet className="w-5 h-5" />
                </div>
                <h3 className="font-heading text-base sm:text-lg font-bold text-on-surface tracking-tight leading-snug">
                  Cuentas y Espacios
                </h3>
              </div>

              <p className="text-sm text-on-surface-variant leading-relaxed">
                Separa finanzas personales, negocio o cartera de préstamos con saldos y divisas independientes.
              </p>
            </div>

            {/* Micro-UI serena: lista estática de espacios y divisas */}
            <div className="rounded-2xl bg-surface-container-low/60 border border-surface-container-high/60 divide-y divide-surface-container-high/50 text-xs">
              {[
                { name: "Personal", currency: "BOB" },
                { name: "Préstamos", currency: "USD" },
                { name: "Negocio", currency: "BOB" },
              ].map((space) => (
                <div
                  key={space.name}
                  className="px-3.5 py-2 flex items-center justify-between gap-2"
                >
                  <span className="inline-flex items-center gap-2 text-on-surface font-medium min-w-0">
                    <FolderOpen className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span className="truncate">{space.name}</span>
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-on-surface-variant shrink-0">
                    {space.currency}
                  </span>
                </div>
              ))}
            </div>
          </article>

          {/* Card 3: Recibos Digitales (5 cols) */}
          <article className="group lg:col-span-5 bg-surface-container-lowest p-6 sm:p-7 rounded-3xl border border-surface-container-high/80 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/[0.05] transition-all duration-200 flex flex-col justify-between gap-6">
            <div>
              <div className="mb-3 flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 shrink-0 rounded-xl bg-primary/10 text-primary border border-primary/15 flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-colors">
                  <ReceiptText className="w-5 h-5" />
                </div>
                <h3 className="font-heading text-base sm:text-lg font-bold text-on-surface tracking-tight leading-snug">
                  Recibos Digitales
                </h3>
              </div>

              <p className="text-sm text-on-surface-variant leading-relaxed">
                Emite comprobantes con folio y desglose de capital e interés, listos para compartir o imprimir en PDF.
              </p>
            </div>

            {/* Micro-UI serena: tira de recibo */}
            <div className="rounded-2xl bg-surface-container-low/60 border border-dashed border-surface-container-high px-4 py-3 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="font-mono font-bold text-on-surface shrink-0">#FP-842</span>
                <span className="font-heading font-extrabold text-primary text-sm tabular-nums shrink-0">
                  $200.00
                </span>
              </div>
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                <Check className="w-3.5 h-3.5 stroke-[3] shrink-0" />
                <span>PDF</span>
              </span>
            </div>
          </article>

          {/* Card 4: Kardex de Clientes (7 cols) */}
          <article className="group lg:col-span-7 bg-surface-container-lowest p-6 sm:p-7 rounded-3xl border border-surface-container-high/80 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/[0.05] transition-all duration-200 flex flex-col justify-between gap-6">
            <div>
              <div className="mb-3 flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 shrink-0 rounded-xl bg-primary/10 text-primary border border-primary/15 flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-colors">
                  <UserCheck className="w-5 h-5" />
                </div>
                <h3 className="font-heading text-base sm:text-lg font-bold text-on-surface tracking-tight leading-snug">
                  Kardex de Clientes
                </h3>
              </div>

              <p className="text-sm text-on-surface-variant leading-relaxed max-w-lg">
                Monitorea el historial de cobros, saldos pendientes y el semáforo automático de puntualidad.
              </p>
            </div>

            {/* Micro-UI serena: avatares dinámicos + estado */}
            <div className="space-y-2">
              <div className="rounded-2xl bg-surface-container-low/60 border border-surface-container-high/60 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <ContactAvatar
                    name="Carlos Ramírez"
                    size={32}
                    className="rounded-full shrink-0"
                  />
                  <p className="font-semibold text-on-surface truncate">
                    Carlos Ramírez
                  </p>
                </div>
                <span className="badge-al-dia inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0">
                  Al día
                </span>
              </div>

              <div className="rounded-2xl bg-surface-container-low/60 border border-surface-container-high/60 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <ContactAvatar
                    name="Mariana Vega"
                    size={32}
                    className="rounded-full shrink-0"
                  />
                  <p className="font-semibold text-on-surface truncate">
                    Mariana Vega
                  </p>
                </div>
                <span className="badge-atrasado inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0">
                  Con atraso
                </span>
              </div>
            </div>
          </article>
        </div>

        {/* Franja compacta de confianza */}
        <div className="mt-8 sm:mt-10 pt-6 border-t border-surface-container-high/50 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs font-medium text-on-surface-variant">
          {trustItems.map((item) => {
            const Icon = item.icon;
            return (
              <span key={item.label} className="inline-flex items-center gap-1.5">
                <Icon className="w-3.5 h-3.5 text-primary shrink-0" />
                <span>{item.label}</span>
              </span>
            );
          })}
        </div>
      </div>
    </section>
  );
}
