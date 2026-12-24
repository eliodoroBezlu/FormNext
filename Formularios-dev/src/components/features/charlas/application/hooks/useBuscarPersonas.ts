"use client";

import { useEffect, useState } from "react";
import { charlasAdapter } from "../../infrastructure/adapters/charlasAdapter";
import type { Persona } from "../../domain/models/charla";

const ESPERA_MS = 250;
const MINIMO = 3;

/** Busca por carnet o nombre mientras se escribe. */
export function useBuscarPersonas(texto: string) {
  const q = texto.trim();
  const [resultado, setResultado] = useState<{ q: string; personas: Persona[]; error: string | null }>({
    q: "",
    personas: [],
    error: null,
  });

  useEffect(() => {
    if (q.length < MINIMO) return;
    let vigente = true;
    const espera = setTimeout(async () => {
      const r = await charlasAdapter.buscarPersonas(q);
      if (vigente) setResultado({ q, personas: r.ok ? r.datos : [], error: r.ok ? null : r.error });
    }, ESPERA_MS);
    return () => {
      vigente = false;
      clearTimeout(espera);
    };
  }, [q]);

  const suficiente = q.length >= MINIMO;
  const alDia = resultado.q === q;
  return {
    // Mientras llega lo nuevo se deja lo anterior: la lista no parpadea.
    personas: suficiente ? resultado.personas : [],
    error: suficiente && alDia ? resultado.error : null,
    buscando: suficiente && !alDia,
    sinResultados: suficiente && alDia && !resultado.error && resultado.personas.length === 0,
  };
}
