"use client";

import { useState } from "react";
import { useConsulta } from "@/hooks/useConsulta";
import { useUserRole } from "@/hooks/useUserRole";
import { Role } from "@/lib/routePermissions";
import { estadoEquiposAdapter } from "../../infrastructure/adapters/estadoEquiposAdapter";
import type { PedidoDeCambio } from "../../domain/models/cambioEstado";

/** El backend lo vuelve a comprobar, y además exige que sea de su área. */
export function usePuedeCambiarEstado(): boolean {
  const { hasAnyRole } = useUserRole();
  return hasAnyRole([Role.ADMIN, Role.SUPERVISOR]);
}

/** Guarda el cambio; devuelve el error, o `null` si se guardó. */
export function useCambiarEstado() {
  const [guardando, setGuardando] = useState(false);
  const cambiar = async (id: string, pedido: PedidoDeCambio): Promise<string | null> => {
    setGuardando(true);
    const r = await estadoEquiposAdapter.cambiar(id, pedido);
    setGuardando(false);
    return r.ok ? null : r.error;
  };
  return { cambiar, guardando };
}

export const useHistorialDeEstados = (id: string) => useConsulta(id, () => estadoEquiposAdapter.historial(id));

export const useFueraDeUso = () => useConsulta("fuera-de-uso", () => estadoEquiposAdapter.fueraDeUso());
