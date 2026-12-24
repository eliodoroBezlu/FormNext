"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useUserRole } from "@/hooks/useUserRole";
import { charlasAdapter } from "../../infrastructure/adapters/charlasAdapter";

const CLAVE = "charlas.area";
const oyentes = new Set<() => void>();

const suscribir = (avisar: () => void) => {
  oyentes.add(avisar);
  window.addEventListener("storage", avisar);
  return () => {
    oyentes.delete(avisar);
    window.removeEventListener("storage", avisar);
  };
};

/**
 * El área con la que trabaja esta tablet. Se elige una vez y queda guardada en
 * el equipo; sin elección, la del trabajador de la sesión.
 */
export function useAreaDeCharlas() {
  const guardada = useSyncExternalStore(
    suscribir,
    () => localStorage.getItem(CLAVE) ?? "",
    () => "",
  );
  const { user, isLoading } = useUserRole();
  const [areas, setAreas] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;
    charlasAdapter
      .areas()
      .then((a) => vigente && setAreas(a))
      .catch(() => vigente && setError("No se pudieron cargar las áreas. Recargue la página."));
    return () => {
      vigente = false;
    };
  }, []);

  const area = useMemo(() => {
    if (!areas) return "";
    return [guardada, user?.area ?? ""].find((a) => areas.includes(a)) ?? "";
  }, [areas, guardada, user?.area]);

  const elegir = useCallback((nueva: string) => {
    localStorage.setItem(CLAVE, nueva);
    oyentes.forEach((avisar) => avisar());
  }, []);

  return { area, areas: areas ?? [], elegir, error, cargando: !error && (!areas || isLoading) };
}
