import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MODO_MANTENIMIENTO } from "@/config/mantenimiento";
import { PantallaMantenimiento } from "@/components/pantalla-mantenimiento";
import { LandingHeader } from "@/components/landing/landing-header";
import { HeroSection } from "@/components/landing/hero-section";
import { FeaturesBento } from "@/components/landing/features-bento";
import { FaqAccordion } from "@/components/landing/faq-and-legal";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingLegalProvider } from "@/components/landing/landing-legal-provider";
import { Snowfall } from "@/components/snowfall";
import { faqs, GITHUB_WEB_URL } from "@/components/landing/landing-data";

export default function Home() {
  if (MODO_MANTENIMIENTO) {
    return <PantallaMantenimiento />;
  }

  return (
    <LandingLegalProvider>
      <Snowfall />
      <div className="min-h-screen bg-surface text-on-surface antialiased flex flex-col selection:bg-primary-container selection:text-on-primary-container">
        <LandingHeader />

        <main className="w-full pt-16 bg-surface overflow-x-clip">
          <HeroSection />

          <FeaturesBento />

          {/* ─── SECCIÓN: PREGUNTAS FRECUENTES ─── */}
          <section className="w-full py-16 sm:py-20 bg-surface-container-low/60 border-t border-surface-container-high/50">
            <div id="faq" className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-[100px]">
              <div className="text-center mb-9 sm:mb-11">
                <p className="font-mono text-primary font-semibold text-xs uppercase tracking-widest leading-none">
                  Dudas rápidas
                </p>
                <h2 className="font-heading text-2xl sm:text-4xl font-extrabold text-on-surface mt-2.5 tracking-tight">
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
