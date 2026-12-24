"use client";

import { useUserRole } from "@/hooks/useUserRole";
import { Role } from "@/lib/routePermissions";

/**
 * Quién carga el catálogo y pone las metas. El backend lo vuelve a comprobar:
 * esto solo decide qué se muestra.
 */
export function usePuedeGestionarCharlas(): boolean {
  const { hasAnyRole } = useUserRole();
  return hasAnyRole([Role.ADMIN, Role.SUPERINTENDENTE]);
}

/** Quién anula una lista que ya tiene firmas. También lo comprueba el backend. */
export function usePuedeAnularListas(): boolean {
  const { hasAnyRole } = useUserRole();
  return hasAnyRole([Role.ADMIN, Role.SUPERINTENDENTE, Role.SUPERVISOR]);
}
