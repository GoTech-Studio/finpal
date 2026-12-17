import type { Metadata } from "next";
import { Suspense } from "react";
import { signIn } from "../actions";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = {
  title: "Iniciar Sesión",
};

export default function SignInPage() {
  return (
    <>
      <div className="mb-5">
        <h1 className="font-heading text-2xl text-on-surface font-extrabold tracking-tight leading-tight">
          Bienvenido de nuevo
        </h1>
        <p className="text-xs sm:text-sm text-on-surface-variant mt-1 leading-relaxed">
          Ingresa a tu cuenta para gestionar tus espacios y cobros.
        </p>
      </div>

      <Suspense fallback={<div className="h-[248px] animate-pulse rounded-xl bg-surface-container-low/60" />}>
        <LoginForm action={signIn} />
      </Suspense>
    </>
  );
}
