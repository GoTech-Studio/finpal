"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { FinPalLogo } from "@/components/finpal-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { clearSessionAccent } from "@/lib/theme-utils";
import { scrollToLandingSection } from "./landing-data";

const navLinks = [
  { href: "#vista-previa", label: "Vista previa" },
  { href: "#alcance", label: "Funciones" },
  { href: "#faq", label: "Preguntas" },
];

export function LandingHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-200 ${
        scrolled || mobileMenuOpen
          ? "bg-surface-container-lowest/90 backdrop-blur-xl border-b border-surface-container-high/70 shadow-[0_1px_12px_rgba(19,27,46,0.05)]"
          : "bg-surface/80 backdrop-blur-md border-b border-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-3 relative">
        <Link
          href="/"
          onClick={(e) => {
            clearSessionAccent();
            e.preventDefault();
            setMobileMenuOpen(false);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="flex items-center gap-2.5 group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl py-1 shrink-0"
          aria-label="FinPal Inicio"
        >
          <FinPalLogo size={32} className="w-8 h-8 transition-transform duration-200 group-hover:scale-105" />
          <span className="font-heading text-xl font-extrabold tracking-tight text-on-surface">
            Fin<span className="text-primary">Pal</span>
          </span>
        </Link>

        <nav
          className="hidden md:flex lg:absolute lg:left-1/2 lg:-translate-x-1/2 items-center gap-1 rounded-full bg-surface-container-low/70 border border-surface-container-high/50 px-1.5 py-1"
          aria-label="Navegación principal"
        >
          {navLinks.map((item) => (
            <a
              key={item.href}
              className="px-3 lg:px-3.5 py-1.5 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container-lowest/90 text-xs lg:text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              href={item.href}
              onClick={(e) => {
                if (scrollToLandingSection(item.href)) {
                  e.preventDefault();
                }
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 lg:gap-2.5 shrink-0">
          <ThemeToggle className="w-9 h-9 flex items-center justify-center bg-surface-container-low/70 border border-surface-container-high/60" />

          <span className="hidden sm:block h-4 w-px bg-surface-container-high/80 shrink-0" aria-hidden="true" />

          <Link
            href="/iniciar-sesion"
            className="hidden sm:inline-flex items-center justify-center h-9 px-2.5 lg:px-3 rounded-xl text-xs lg:text-sm font-semibold text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Iniciar sesión
          </Link>

          <motion.div className="hidden sm:block" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link
              href="/registrarse"
              className="inline-flex items-center justify-center h-9 px-3.5 lg:px-4 rounded-xl bg-primary text-on-primary text-xs lg:text-sm font-semibold hover:bg-primary-container transition-all cursor-pointer shadow-xs shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Empezar gratis
            </Link>
          </motion.div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden w-9 h-9 inline-flex items-center justify-center rounded-xl text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileMenuOpen}
            aria-controls="landing-mobile-menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Menú móvil desplegable */}
      {mobileMenuOpen && (
        <div
          id="landing-mobile-menu"
          className="md:hidden border-t border-surface-container-high/60 bg-surface-container-lowest/98 backdrop-blur-xl shadow-lg"
        >
          <nav className="px-4 py-3 flex flex-col gap-1" aria-label="Navegación móvil">
            {navLinks.map((item) => (
              <button
                key={item.href}
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  scrollToLandingSection(item.href);
                }}
                className="w-full text-left min-h-[44px] px-3.5 flex items-center rounded-xl text-sm font-medium text-on-surface-variant hover:text-primary hover:bg-surface-container-low transition-colors touch-manipulation cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 mt-1 border-t border-surface-container-high/50 sm:hidden">
              <Link
                href="/iniciar-sesion"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] px-3.5 flex items-center rounded-xl text-sm font-semibold text-primary hover:bg-surface-container-low transition-colors"
              >
                Iniciar sesión
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
