-- ============================================================================
-- FINPAL - Migración 11: Endurecimiento de Espacios, Cuentas y Recurrentes
-- ============================================================================
-- Script 100% aditivo, idempotente y no destructivo.
-- 1. Asegura la política RLS FOR UPDATE sobre public.espacios_trabajo
--    restringida explícitamente al propietario.
-- 2. Extiende el aislamiento entre espacios (anti-IDOR) a
--    public.movimientos_recurrentes mediante trigger BEFORE INSERT OR UPDATE.
-- 3. Añade cuotas máximas en PostgreSQL para cuentas_dinero (50) y
--    movimientos_recurrentes (100) por espacio de trabajo.
-- ============================================================================

-- 1. Política RLS FOR UPDATE explícita para espacios_trabajo
DROP POLICY IF EXISTS "Propietarios actualizan sus espacios" ON public.espacios_trabajo;
CREATE POLICY "Propietarios actualizan sus espacios"
  ON public.espacios_trabajo FOR UPDATE
  USING (propietario_id = auth.uid())
  WITH CHECK (propietario_id = auth.uid());

-- 2. Trigger de aislamiento entre espacios para movimientos_recurrentes
CREATE OR REPLACE FUNCTION public.validar_espacio_movimiento_recurrente()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  entidad_espacio UUID;
BEGIN
  SELECT espacio_id INTO entidad_espacio
  FROM public.cuentas_dinero
  WHERE id = NEW.cuenta_dinero_id;

  IF entidad_espacio IS NULL OR entidad_espacio <> NEW.espacio_id THEN
    RAISE EXCEPTION 'La cuenta no pertenece al mismo espacio del movimiento recurrente';
  END IF;

  IF NEW.categoria_id IS NOT NULL THEN
    SELECT espacio_id INTO entidad_espacio
    FROM public.categorias
    WHERE id = NEW.categoria_id;

    IF entidad_espacio IS NULL OR entidad_espacio <> NEW.espacio_id THEN
      RAISE EXCEPTION 'La categoría no pertenece al mismo espacio del movimiento recurrente';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DO $$
BEGIN
  IF to_regclass('public.movimientos_recurrentes') IS NOT NULL THEN
    DROP TRIGGER IF EXISTS validar_espacio_movimiento_recurrente ON public.movimientos_recurrentes;
    CREATE TRIGGER validar_espacio_movimiento_recurrente
      BEFORE INSERT OR UPDATE ON public.movimientos_recurrentes
      FOR EACH ROW
      EXECUTE FUNCTION public.validar_espacio_movimiento_recurrente();
  END IF;
END $$;

-- 3. Cuotas anti-abuso adicionales (cuentas_dinero y movimientos_recurrentes)
CREATE OR REPLACE FUNCTION public.validar_cuotas_adicionales()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  total_actual BIGINT;
BEGIN
  IF TG_TABLE_NAME = 'cuentas_dinero' THEN
    SELECT COUNT(*) INTO total_actual
    FROM public.cuentas_dinero
    WHERE espacio_id = NEW.espacio_id;

    IF total_actual >= 50 THEN
      RAISE EXCEPTION 'Límite de seguridad alcanzado: máximo 50 cuentas por espacio de trabajo.';
    END IF;
  ELSIF TG_TABLE_NAME = 'movimientos_recurrentes' THEN
    SELECT COUNT(*) INTO total_actual
    FROM public.movimientos_recurrentes
    WHERE espacio_id = NEW.espacio_id;

    IF total_actual >= 100 THEN
      RAISE EXCEPTION 'Límite de seguridad alcanzado: máximo 100 movimientos recurrentes por espacio de trabajo.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_cuota_cuentas_dinero ON public.cuentas_dinero;
CREATE TRIGGER trg_cuota_cuentas_dinero
  BEFORE INSERT ON public.cuentas_dinero
  FOR EACH ROW
  EXECUTE FUNCTION public.validar_cuotas_adicionales();

DO $$
BEGIN
  IF to_regclass('public.movimientos_recurrentes') IS NOT NULL THEN
    DROP TRIGGER IF EXISTS trg_cuota_movimientos_recurrentes ON public.movimientos_recurrentes;
    CREATE TRIGGER trg_cuota_movimientos_recurrentes
      BEFORE INSERT ON public.movimientos_recurrentes
      FOR EACH ROW
      EXECUTE FUNCTION public.validar_cuotas_adicionales();
  END IF;
END $$;
