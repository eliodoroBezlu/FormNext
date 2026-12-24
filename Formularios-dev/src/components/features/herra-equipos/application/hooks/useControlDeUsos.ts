"use client";

import { useCallback, useEffect, useState } from "react";
import {
  listarPlantillasAdapter,
  verificarControlDeUsosAdapter,
  type DecisionControlDeUsos,
  type PlantillaResumen,
} from "../../infrastructure/adapters/controlDeUsosAdapter";

/**
 * Cuando el control de usos manda al equipo a otra plantilla (el tecle que ya
 * completó sus pre-usos va a la frecuente), el equipo elegido viaja con él
 * para no tener que elegirlo dos veces. Vive unos minutos.
 */
const CLAVE = "control_de_usos_preseleccion";
const VIGENCIA_MS = 5 * 60 * 1000;

interface Preseleccion {
  templateCode: string;
  codigo: string;
  guardada: number;
}

export function guardarPreseleccion(templateCode: string, codigo: string): void {
  try {
    const p: Preseleccion = { templateCode, codigo, guardada: Date.now() };
    sessionStorage.setItem(CLAVE, JSON.stringify(p));
  } catch {
    // Sin sessionStorage el inspector elige el equipo otra vez; nada más.
  }
}

/**
 * El código preseleccionado para esta plantilla, si lo hay. No lo consume
 * (React puede llamar dos veces al inicializador del estado): se olvida al
 * continuar con `olvidarPreseleccion`.
 */
export function leerPreseleccion(templateCode: string): string | null {
  try {
    const crudo = sessionStorage.getItem(CLAVE);
    if (!crudo) return null;
    const p = JSON.parse(crudo) as Preseleccion;
    if (p.templateCode !== templateCode) return null;
    return Date.now() - p.guardada < VIGENCIA_MS ? p.codigo : null;
  } catch {
    return null;
  }
}

export function olvidarPreseleccion(): void {
  try {
    sessionStorage.removeItem(CLAVE);
  } catch {
    // Nada que olvidar.
  }
}

interface Resultado {
  clave: string;
  decision?: DecisionControlDeUsos;
  error?: string;
}

/**
 * Revisa el control de usos del equipo elegido: cuántos usos lleva y si le
 * toca esta plantilla u otra. Se consulta al elegir el equipo, así el
 * inspector lo ve antes de continuar.
 */
export function useControlDeUsos(templateCode: string, codigo: string | null) {
  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const clave = codigo ? `${templateCode}|${codigo}|${intento}` : null;

  useEffect(() => {
    if (!codigo || !clave) return;
    let vigente = true;
    verificarControlDeUsosAdapter(codigo, templateCode).then((r) => {
      if (!vigente) return;
      setResultado(r.ok ? { clave, decision: r.decision } : { clave, error: r.error });
    });
    return () => {
      vigente = false;
    };
  }, [clave, codigo, templateCode]);

  const reintentar = useCallback(() => setIntento((n) => n + 1), []);
  const actual = resultado?.clave === clave ? resultado : null;
  return {
    decision: actual?.decision ?? null,
    error: actual?.error ?? null,
    revisando: !!clave && !actual,
    reintentar,
  };
}

/** Las plantillas vigentes, para elegir la «siguiente» en el constructor. */
export function usePlantillasParaControl(): PlantillaResumen[] {
  const [plantillas, setPlantillas] = useState<PlantillaResumen[]>([]);
  useEffect(() => {
    let vigente = true;
    listarPlantillasAdapter()
      .then((p) => {
        if (vigente) setPlantillas(p);
      })
      .catch((e: unknown) => console.error("No se pudieron cargar las plantillas:", e));
    return () => {
      vigente = false;
    };
  }, []);
  return plantillas;
}
