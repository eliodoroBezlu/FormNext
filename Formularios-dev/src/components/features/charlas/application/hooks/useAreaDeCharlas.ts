"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useUserRole } from "@/hooks/useUserRole";
import { charlasAdapter } from "../../infrastructure/adapters/charlasAdapter";
import { areaElegible, type AreaDeCharlas } from "../../domain/models/charla";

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
  const [areas, setAreas] = useState<AreaDeCharlas[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;
    void charlasAdapter.obtenerAreasDeCharlas().then((r) => {
      if (!vigente) return;
      if (r.ok) setAreas(r.datos);
      else setError(r.error);
    });
    return () => {
      vigente = false;
    };
  }, []);

  const area = useMemo(() => {
    if (!areas) return "";
    return areaElegible(areas, guardada) || areaElegible(areas, user?.area);
  }, [areas, guardada, user?.area]);

  const elegir = useCallback((nueva: string) => {
    localStorage.setItem(CLAVE, nueva);
    oyentes.forEach((avisar) => avisar());
  }, []);

  return { area, areas: (areas ?? []).map((a) => a.nombre), elegir, error, cargando: !error && (!areas || isLoading) };
}
