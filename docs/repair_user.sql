-- ==========================================================
-- SCRIPT DE REPARACIÓN DE USUARIO - TRAGALERO
-- ==========================================================
-- Este script se pega completo en el SQL Editor de Supabase y se ejecuta con 'Run'.
-- Antes de correrlo hay que cambiar 'TU_EMAIL_AQUI@ejemplo.com' por el correo real.

-- 0. Corregir restricción de contraseña (permite sincronizar usuarios de Auth)
ALTER TABLE public.usuarios ALTER COLUMN password DROP NOT NULL;

DO $$
DECLARE
    target_email TEXT := 'TU_EMAIL_AQUI@ejemplo.com'; -- <--- CAMBIA ESTO
    target_id UUID;
    target_name TEXT;
BEGIN
    -- 1. Buscar el ID del usuario en auth.users
    SELECT id, COALESCE(raw_user_meta_data->>'full_name', raw_user_meta_data->>'username', SPLIT_PART(email, '@', 1))
    INTO target_id, target_name
    FROM auth.users
    WHERE email = target_email;

    IF target_id IS NULL THEN
        RAISE EXCEPTION 'No se encontró ningún usuario con el correo % en la tabla auth.users.', target_email;
    END IF;

    -- 2. Insertar o actualizar en public.usuarios
    INSERT INTO public.usuarios (id, name, role)
    VALUES (target_id, target_name, 'Owner')
    ON CONFLICT (id) DO UPDATE SET
        name = COALESCE(public.usuarios.name, EXCLUDED.name);

    RAISE NOTICE 'Usuario % (%) sincronizado con éxito.', target_name, target_email;

END $$;
