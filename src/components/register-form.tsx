"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Calculator, Check, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";

interface RegisterFormProps {
  action: (formData: FormData) => void | Promise<void>;
}

export function RegisterForm({ action }: RegisterFormProps) {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");
  const monto = searchParams.get("monto");
  const tasa = searchParams.get("tasa");
  const plazo = searchParams.get("plazo");
  const modalidad = searchParams.get("modalidad");

  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const strength = useMemo(() => {
    if (!password) return { score: 0, label: "", color: "bg-surface-container-high" };
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score += 1;

    if (score <= 1) return { score: 1, label: "Básica", color: "bg-rose-500" };
    if (score === 2) return { score: 2, label: "Aceptable", color: "bg-amber-500" };
    if (score === 3) return { score: 3, label: "Buena", color: "bg-emerald-500" };
    return { score: 4, label: "Segura", color: "bg-primary" };
  }, [password]);

  const hasSimPrefill = Boolean(monto && tasa && plazo);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    try {
      await action(new FormData(event.currentTarget));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <form className="space-y-3.5" onSubmit={submit}>
        {/* Contexto preservado si el usuario llegó desde el simulador */}
        {hasSimPrefill && (
          <div className="p-2.5 rounded-xl bg-primary/8 border border-primary/20 flex items-center gap-2.5 text-xs">
            <Calculator className="w-4 h-4 text-primary shrink-0" />
            <p className="text-on-surface-variant font-mono text-[11px] truncate">
              <span className="font-sans font-semibold text-on-surface">Simulación:</span>{" "}
              ${Number(monto).toLocaleString("en-US")} · {tasa}% · {plazo}m (
              {modalidad === "frances" ? "Francés" : "Interés"})
            </p>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-on-surface" htmlFor="register-email">
            Correo electrónico
          </label>
          <div className="relative flex items-center">
            <Mail className="absolute left-3.5 h-4 w-4 text-outline pointer-events-none" />
            <input
              autoComplete="email"
              className="h-11 w-full rounded-xl border border-surface-container-high/90 bg-surface-container-lowest pl-10 pr-3.5 text-base sm:text-sm text-on-surface placeholder:text-outline/75 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              id="register-email"
              name="email"
              placeholder="tu@correo.com"
              required
              type="email"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-on-surface" htmlFor="register-password">
            Contraseña
          </label>
          <div className="relative flex items-center">
            <Lock className="absolute left-3.5 h-4 w-4 text-outline pointer-events-none" />
            <input
              autoComplete="new-password"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 w-full rounded-xl border border-surface-container-high/90 bg-surface-container-lowest pl-10 pr-11 text-base sm:text-sm text-on-surface placeholder:text-outline/75 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              id="register-password"
              name="password"
              placeholder="Mínimo 8 caracteres"
              required
              type={showPassword ? "text" : "password"}
            />
            <button
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              className="absolute right-2.5 w-8 h-8 inline-flex items-center justify-center rounded-lg text-outline transition hover:text-on-surface hover:bg-surface-container-low cursor-pointer"
              onClick={() => setShowPassword((value) => !value)}
              type="button"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {/* Indicador compacto de fortaleza */}
          <div className="pt-0.5 space-y-1">
            <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
              {[1, 2, 3, 4].map((level) => (
                <div
                  key={level}
                  className={`h-1 rounded-full transition-colors duration-200 ${
                    strength.score >= level ? strength.color : "bg-surface-container-high/80"
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span
                className={`inline-flex items-center gap-1 font-medium ${
                  password.length >= 8 ? "text-emerald-600 dark:text-emerald-400" : "text-on-surface-variant"
                }`}
              >
                <Check className={`w-3 h-3 ${password.length >= 8 ? "opacity-100" : "opacity-40"}`} />
                Mínimo 8 caracteres
              </span>
              {strength.label && (
                <span className="font-semibold text-on-surface-variant">{strength.label}</span>
              )}
            </div>
          </div>
        </div>

        {/* Campo señuelo (Honeypot) al final para no interferir con gestores de contraseñas */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="website_url">Sitio web</label>
          <input id="website_url" name="website_url" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        {/* Consentimiento activo Clickwrap */}
        <div className="flex items-start gap-2.5 pt-0.5">
          <input
            id="accept_terms"
            name="accept_terms"
            type="checkbox"
            required
            className="mt-0.5 h-4 w-4 rounded border-surface-container-high accent-primary cursor-pointer shrink-0"
          />
          <label
            htmlFor="accept_terms"
            className="text-xs text-on-surface-variant leading-snug cursor-pointer select-none"
          >
            Soy mayor de 18 años y acepto los{" "}
            <Link href="/terminos" target="_blank" className="text-primary font-semibold hover:underline">
              Términos
            </Link>{" "}
            y la{" "}
            <Link href="/privacidad" target="_blank" className="text-primary font-semibold hover:underline">
              Privacidad
            </Link>
            .
          </label>
        </div>

        <button
          className="mt-1 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-on-primary shadow-sm shadow-primary/15 transition-all hover:bg-primary-container active:scale-[0.99] disabled:opacity-75 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          disabled={loading}
          type="submit"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Creando cuenta...</span>
            </>
          ) : (
            <>
              <span>Crear mi cuenta gratis</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-3.5 rounded-xl border border-error/25 bg-error-container/70 p-3 text-xs font-semibold text-on-error-container leading-relaxed"
        >
          {error}
        </div>
      )}
    </>
  );
}
