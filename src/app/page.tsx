import Link from "next/link";
import {
  ArrowRight,
  BadgePercent,
  ReceiptText,
  UserCheck,
  Wallet,
} from "lucide-react";
import { MODO_MANTENIMIENTO } from "@/config/mantenimiento";
import { PantallaMantenimiento } from "@/components/pantalla-mantenimiento";
import { LandingHeader } from "@/components/landing/landing-header";
import { HeroSection } from "@/components/landing/hero-section";
import { LoanSimulator } from "@/components/landing/loan-simulator";
import { FaqAccordion } from "@/components/landing/faq-and-legal";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingLegalProvider } from "@/components/landing/landing-legal-provider";
import { Snowfall } from "@/components/snowfall";
import { faqs, GITHUB_WEB_URL, metrics } from "@/components/landing/landing-data";

const features = [
  {
    title: "Cuentas y Billeteras",
    description:
      "Controla saldos de efectivo, bancos y billeteras con transferencias y trazabilidad.",
    tag: "Liquidez",
    icon: Wallet,
  },
  {
    title: "Préstamos y Ventas a Crédito",
    description:
      "Registra dinero prestado o ventas en cuotas sin descontar de tus cuentas, con o sin interés.",
    tag: "Flexible",
    icon: BadgePercent,
  },
  {
    title: "Recibos Digitales",
    description:
      "Emite comprobantes con folio y desglose claro, listos para compartir o imprimir en PDF.",
    tag: "PDF & Folio",
    icon: ReceiptText,
  },
  {
    title: "Kardex de Clientes",
    description:
      "Monitorea el historial de cobros, saldos pendientes y el semáforo de puntualidad.",
    tag: "Historial",
    icon: UserCheck,
  },
];

export default function Home() {
  if (MODO_MANTENIMIENTO) {
    return <PantallaMantenimiento />;
  }

  return (
    <LandingLegalProvider>
      <Snowfall />
      <div className="min-h-screen bg-surface text-on-surface antialiased flex flex-col selection:bg-primary-container selection:text-on-primary-container">
        <LandingHeader />

        <main className="w-full pt-16 bg-surface overflow-x-hidden">
          <HeroSection />

          {/* ─── CINTILLO DE MÉTRICAS RÁPIDAS ─── */}
          <section className="w-full py-7 sm:py-8 bg-surface-container-lowest border-b border-surface-container-high/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 md:gap-0 md:divide-x md:divide-surface-container-high/60 text-center">
                {metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="px-3 py-2 rounded-xl md:rounded-none transition-colors"
                  >
                    <p
                      className={`font-heading text-xl sm:text-2xl font-extrabold tracking-tight ${
                        metric.highlight ? "text-primary" : "text-on-surface"
                      }`}
                    >
                      {metric.value}
                    </p>
                    <p className="text-xs sm:text-[13px] text-on-surface-variant font-medium mt-1">
                      {metric.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <LoanSimulator />

          {/* ─── SECCIÓN: CARACTERÍSTICAS ─── */}
          <section className="w-full py-16 sm:py-24 bg-surface scroll-mt-20" id="alcance">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
              <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
                <span className="font-mono text-primary font-semibold text-xs uppercase tracking-widest">
                  Funciones clave
                </span>
                <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-on-surface mt-2 tracking-tight text-balance">
                  Todo lo que necesitas, sin ruido
                </h2>
                <p className="text-sm sm:text-base text-on-surface-variant mt-2.5 leading-relaxed">
                  Diseñado para gestionar préstamos, cobros y saldos reales con la claridad de un libro mayor moderno.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {features.map((feature) => {
                  const IconComponent = feature.icon;
                  return (
                    <div
                      key={feature.title}
                      className="group bg-surface-container-lowest p-6 rounded-2xl border border-surface-container-high/80 hover:border-primary/40 hover:shadow-md hover:shadow-primary/[0.05] transition-all duration-200 flex flex-col justify-between"
                    >
                      <div>
                        <div className="mb-5 flex items-center justify-between gap-2">
                          <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary border border-primary/15 flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-colors">
                            <IconComponent className="w-5 h-5" />
                          </div>
                          <span className="text-[11px] font-mono font-semibold text-on-surface-variant bg-surface-container-low px-2.5 py-1 rounded-full border border-surface-container-high/60">
                            {feature.tag}
                          </span>
                        </div>

                        <h3 className="font-heading text-base sm:text-lg font-bold text-on-surface mb-2 tracking-tight">
                          {feature.title}
                        </h3>
                        <p className="text-sm text-on-surface-variant leading-relaxed">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ─── SECCIÓN: PREGUNTAS FRECUENTES ─── */}
          <section
            className="w-full py-16 sm:py-20 bg-surface-container-low/60 border-t border-surface-container-high/50 scroll-mt-20"
            id="faq"
          >
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-9 sm:mb-11">
                <span className="font-mono text-primary font-semibold text-xs uppercase tracking-widest">
                  Dudas rápidas
                </span>
                <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-on-surface mt-2 tracking-tight">
                  Preguntas frecuentes
                </h2>
                <p className="text-sm sm:text-base text-on-surface-variant mt-2">
                  Respuestas directas sobre cómo funciona FinPal.
                </p>
              </div>

              <FaqAccordion />

              {/* Schema.org FAQPage para SEO (renderizado en servidor) */}
              <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                  __html: JSON.stringify({
                    "@context": "https://schema.org",
                    "@type": "FAQPage",
                    mainEntity: faqs.map((faq) => ({
                      "@type": "Question",
                      name: faq.pregunta,
                      acceptedAnswer: {
                        "@type": "Answer",
                        text: faq.respuesta,
                      },
                    })),
                  }),
                }}
              />
            </div>
          </section>

          {/* ─── BANNER FINAL ─── */}
          <section className="w-full py-16 sm:py-20 bg-surface border-t border-surface-container-high/40">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="relative overflow-hidden rounded-3xl bg-surface-container-lowest border border-surface-container-high/80 shadow-xl shadow-on-surface/[0.04] dark:shadow-black/25 px-6 py-12 sm:px-12 sm:py-16 text-center">
                <div
                  aria-hidden="true"
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[240px] bg-primary/12 blur-[90px] rounded-full pointer-events-none"
                />

                <div className="relative z-10">
                  <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-on-surface tracking-tight text-balance">
                    Organiza tus finanzas hoy
                  </h2>
                  <p className="text-sm sm:text-base text-on-surface-variant mt-2.5 max-w-lg mx-auto leading-relaxed">
                    Empieza gratis en 30 segundos. Sin tarjetas, sin anuncios y con control total de tus datos.
                  </p>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 mt-7 max-w-sm sm:max-w-none mx-auto">
                    <Link
                      className="min-h-[48px] px-6 py-3 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-semibold text-sm sm:text-base transition-all shadow-md shadow-primary/15 inline-flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                      href="/registrarse"
                    >
                      <span>Crear cuenta gratis</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      className="min-h-[48px] px-6 py-3 rounded-xl bg-surface-container-low text-on-surface hover:bg-surface-container font-semibold text-sm sm:text-base transition-colors border border-surface-container-high/80 inline-flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      href="/iniciar-sesion"
                    >
                      <span>Iniciar sesión</span>
                    </Link>
                  </div>
                  <p className="text-xs text-on-surface-variant mt-6">
                    Software libre y transparente ·{" "}
                    <a
                      href={GITHUB_WEB_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline font-semibold"
                    >
                      Código en GitHub
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </section>

          <LandingFooter />
        </main>
      </div>
    </LandingLegalProvider>
  );
}
