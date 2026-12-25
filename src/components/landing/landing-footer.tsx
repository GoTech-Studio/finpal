"use client";

import { ExternalLink } from "lucide-react";
import { FinPalLogo } from "@/components/finpal-logo";
import { GITHUB_WEB_URL, scrollToLandingSection } from "./landing-data";
import { useLandingLegal } from "./landing-legal-provider";

export function LandingFooter() {
  const { openLegal } = useLandingLegal();

  return (
    <footer className="w-full py-10 bg-surface-container-lowest border-t border-surface-container-high/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-5 text-xs sm:text-sm text-on-surface-variant">
        <div className="flex items-center gap-2.5">
          <FinPalLogo size={24} className="w-6 h-6" />
          <span className="font-heading font-bold text-on-surface">
            Fin<span className="text-primary">Pal</span>
          </span>
          <span className="text-outline-variant" aria-hidden="true">·</span>
          <span className="text-xs">© {new Date().getFullYear()} Josué Chacae</span>
        </div>

        <nav aria-label="Navegación de pie de página" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium">
          <a
            className="hover:text-primary transition-colors py-1"
            href="#vista-previa"
            onClick={(e) => {
              if (scrollToLandingSection("#vista-previa")) {
                e.preventDefault();
              }
            }}
          >
            Vista previa
          </a>
          <a
            className="hover:text-primary transition-colors py-1"
            href="#alcance"
            onClick={(e) => {
              if (scrollToLandingSection("#alcance")) {
                e.preventDefault();
              }
            }}
          >
            Funciones
          </a>
          <a
            className="hover:text-primary transition-colors py-1"
            href="#faq"
            onClick={(e) => {
              if (scrollToLandingSection("#faq")) {
                e.preventDefault();
              }
            }}
          >
            Preguntas
          </a>
          <button
            type="button"
            onClick={() => openLegal("terminos")}
            className="hover:text-primary transition-colors cursor-pointer py-1"
          >
            Términos
          </button>
          <button
            type="button"
            onClick={() => openLegal("privacidad")}
            className="hover:text-primary transition-colors cursor-pointer py-1"
          >
            Privacidad
          </button>
          <a
            className="hover:text-primary transition-colors inline-flex items-center gap-1 py-1"
            href={GITHUB_WEB_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>GitHub</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </nav>
      </div>
    </footer>
  );
}
