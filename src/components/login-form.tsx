"use client";

import { FormEvent, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";

export function LoginForm({ action }: { action: (formData: FormData) => void | Promise<void> }) {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");
  const mensaje = searchParams.get("mensaje");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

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
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-on-surface" htmlFor="email">
            Correo electrónico
          </label>
          <div className="relative flex items-center">
            <Mail className="absolute left-3.5 h-4 w-4 text-outline pointer-events-none" />
            <input
              autoComplete="email"
              className="h-11 w-full rounded-xl border border-surface-container-high/90 bg-surface-container-lowest pl-10 pr-3.5 text-base sm:text-sm text-on-surface placeholder:text-outline/75 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              id="email"
              name="email"
              placeholder="tu@correo.com"
              required
              type="email"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <label className="block text-xs font-semibold text-on-surface" htmlFor="password">
              Contraseña
            </label>
            <a
              className="text-xs font-semibold text-primary transition-colors hover:text-primary-container hover:underline shrink-0"
              href="mailto:hola@finpal.app?subject=Recuperar%20contraseña"
            >
              ¿Olvidaste tu contraseña?
            </a>
          </div>
          <div className="relative flex items-center">
            <Lock className="absolute left-3.5 h-4 w-4 text-outline pointer-events-none" />
            <input
              autoComplete="current-password"
              className="h-11 w-full rounded-xl border border-surface-container-high/90 bg-surface-container-lowest pl-10 pr-11 text-base sm:text-sm text-on-surface placeholder:text-outline/75 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              id="password"
              name="password"
              placeholder="Ingresa tu contraseña"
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
        </div>

        {/* Campo señuelo (Honeypot) al final del formulario para no interferir con gestores de contraseñas */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="website_url">Sitio web</label>
          <input id="website_url" name="website_url" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <div className="flex items-center gap-2.5 pt-0.5">
          <input
            className="h-4 w-4 cursor-pointer rounded border-surface-container-high accent-primary shrink-0"
            id="rememberMe"
            name="remember"
            type="checkbox"
          />
          <label className="cursor-pointer select-none text-xs font-medium text-on-surface leading-tight" htmlFor="rememberMe">
            Recordarme en este dispositivo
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
              <span>Verificando...</span>
            </>
          ) : (
            <>
              <span>Iniciar sesión</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-3.5 p-3 rounded-xl bg-error-container/70 border border-error/25 text-on-error-container text-xs font-semibold leading-relaxed"
        >
          {error}
        </div>
      )}
      {mensaje && (
        <div
          role="status"
          className="mt-3.5 p-3 rounded-xl badge-emerald text-xs font-semibold leading-relaxed"
        >
          {mensaje}
        </div>
      )}
    </>
  );
}
