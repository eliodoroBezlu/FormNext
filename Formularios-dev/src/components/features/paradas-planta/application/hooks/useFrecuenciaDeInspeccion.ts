"use client";

import { useCallback, useEffect, useState } from "react";
import { paradasPlantaAdapter } from "../../infrastructure/adapters/paradasPlantaAdapter";
import type { ResumenFrecuencia } from "../../domain/models/paradaPlanta";

/** El ajuste «Preguntar la frecuencia de inspección» y su avance. */
export function useFrecuenciaDeInspeccion() {
  const [resumen, setResumen] = useState<ResumenFrecuencia | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    let vigente = true;
    void paradasPlantaAdapter.resumenFrecuencia().then((r) => {
      if (!vigente) return;
      if (r.ok) setResumen(r.datos);
      else setError(r.error);
    });
    return () => {
      vigente = false;
    };
  }, []);

  const cambiar = useCallback(async (preguntar: boolean) => {
    setGuardando(true);
    setError(null);
    const r = await paradasPlantaAdapter.cambiarAjusteFrecuencia(preguntar);
    setGuardando(false);
    if (r.ok) setResumen(r.datos);
    else setError(r.error);
  }, []);

  return { resumen, error, guardando, cambiar };
}
