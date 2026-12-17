import type { Metadata } from "next";
import { Suspense } from "react";
import { signUp } from "../actions";
import { RegisterForm } from "@/components/register-form";

export const metadata: Metadata = {
  title: "Crear Cuenta",
};

export default function SignUpPage() {
  return (
    <>
      <div className="mb-5">
        <h1 className="font-heading text-2xl text-on-surface font-extrabold tracking-tight leading-tight">
          Crea tu cuenta gratis
        </h1>
        <p className="text-xs sm:text-sm text-on-surface-variant mt-1 leading-relaxed">
          Organiza tus cuentas, préstamos y cobros en menos de un minuto.
        </p>
      </div>

      <Suspense fallback={<div className="h-[280px] animate-pulse rounded-xl bg-surface-container-low/60" />}>
        <RegisterForm action={signUp} />
      </Suspense>
    </>
  );
}
