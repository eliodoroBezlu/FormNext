"use client";

import { useCallback, useEffect, useState } from "react";
import { tieneFrecuenciaDefinida, type FrecuenciaDeEquipo } from "@/lib/inventario/estadoEquipo";
import { frecuenciaAdapter } from "../../infrastructure/adapters/frecuenciaAdapter";

interface EquipoConFrecuencia {
  _id: string;
  estado?: string;
  frecuencia_inspeccion?: string;
}

/**
 * A qué herramientas elegidas les falta decir cada cuánto se inspeccionan. Si
 * el ajuste está apagado, o no se pudo consultar, no se pregunta nada: la
 * inspección no espera por esto.
 */
export function useFrecuenciaPendiente(aplica: boolean, respondidas: Record<string, FrecuenciaDeEquipo>) {
  const [preguntar, setPreguntar] = useState(false);

  useEffect(() => {
    if (!aplica) return;
    let vigente = true;
    void frecuenciaAdapter.ajuste().then((r) => {
      if (vigente) setPreguntar(r.ok && r.datos.preguntarFrecuencia);
    });
    return () => {
      vigente = false;
    };
  }, [aplica]);

  const sinFrecuencia = useCallback(
    <T extends EquipoConFrecuencia>(equipos: T[]): T[] =>
      aplica && preguntar
        ? equipos.filter((e) => !tieneFrecuenciaDefinida(e.estado, respondidas[e._id] ?? e.frecuencia_inspeccion))
        : [],
    [aplica, preguntar, respondidas],
  );

  return { sinFrecuencia };
}

/** Guarda las respuestas; devuelve el error, o `null` si se guardaron. */
export function useGuardarFrecuencias() {
  const [guardando, setGuardando] = useState(false);
  const guardar = useCallback(async (respuestas: Record<string, FrecuenciaDeEquipo>): Promise<string | null> => {
    setGuardando(true);
    const r = await frecuenciaAdapter.responder(
      Object.entries(respuestas).map(([equipoId, frecuencia]) => ({ equipoId, frecuencia })),
    );
    setGuardando(false);
    return r.ok ? null : r.error;
  }, []);
  return { guardando, guardar };
}
