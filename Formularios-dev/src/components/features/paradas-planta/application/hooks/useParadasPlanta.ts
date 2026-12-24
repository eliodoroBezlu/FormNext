"use client";

import { useCallback, useEffect, useState } from "react";
import { paradasPlantaAdapter } from "../../infrastructure/adapters/paradasPlantaAdapter";
import type { ParadaPlanta } from "../../domain/models/paradaPlanta";

/** El calendario de paradas de planta: listar, anotar un mes y quitarlo. */
export function useParadasPlanta() {
  const [paradas, setParadas] = useState<ParadaPlanta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let vigente = true;
    paradasPlantaAdapter.listar().then((r) => {
      if (!vigente) return;
      if (r.ok) {
        setParadas(r.datos);
        setError(null);
      } else setError(r.error);
      setCargando(false);
    });
    return () => {
      vigente = false;
    };
  }, [version]);

  const recargar = useCallback(() => setVersion((v) => v + 1), []);

  /** Anota un mes; devuelve el error, o `null` si se guardó. */
  const anotar = useCallback(
    async (datos: { anio: number; mes: number; nota?: string }): Promise<string | null> => {
      setGuardando(true);
      const r = await paradasPlantaAdapter.crear(datos);
      setGuardando(false);
      if (!r.ok) return r.error;
      recargar();
      return null;
    },
    [recargar],
  );

  /** Quita un mes; devuelve el error, o `null` si se quitó. */
  const quitar = useCallback(
    async (id: string): Promise<string | null> => {
      const r = await paradasPlantaAdapter.eliminar(id);
      if (!r.ok) return r.error;
      recargar();
      return null;
    },
    [recargar],
  );

  return { paradas, cargando, error, guardando, anotar, quitar };
}
