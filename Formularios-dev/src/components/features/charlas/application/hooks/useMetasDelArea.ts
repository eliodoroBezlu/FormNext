"use client";

import { useEffect, useMemo, useState } from "react";
import { charlasAdapter } from "../../infrastructure/adapters/charlasAdapter";
import type { CharlaElegida, Mes, Programada } from "../../domain/models/charla";
import { useCatalogo, useMetas } from "./useVistasDeCharlas";

export interface MetaPorCantidad {
  programadas: Programada[];
  /** Cuántas más, a elección del facilitador. */
  aEleccion: number;
}

export interface Metas {
  pgr: CharlaElegida[];
  hsdms: MetaPorCantidad;
  ambiente: MetaPorCantidad;
}

const porCantidad = (total: number, programadas: Programada[] = []): MetaPorCantidad => ({
  programadas,
  aEleccion: Math.max(0, total - programadas.length),
});
const totalDe = (m: MetaPorCantidad): number => m.programadas.length + m.aEleccion;

const SIN_METAS: Metas = { pgr: [], hsdms: porCantidad(0), ambiente: porCantidad(0) };

interface Grupo {
  _id: string;
  nombre: string;
}

/** Lo que un área debe dar en un mes: se edita y después se guarda. */
export function useMetasDelArea(area: string, { anio, mes }: Mes) {
  const catalogo = useCatalogo("pgr");
  const hojas = useCatalogo("hsdms");
  const metas = useMetas(area, anio);
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [cambios, setCambios] = useState<{ clave: string; metas: Metas } | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    let vigente = true;
    void charlasAdapter.grupos().then((g) => vigente && setGrupos(g as Grupo[]));
    return () => {
      vigente = false;
    };
  }, []);

  const guardadas = useMemo<Metas>(() => {
    const m = metas.datos?.find((x) => x.mes === mes);
    return m
      ? {
          pgr: m.pgr,
          hsdms: porCantidad(m.hsdms, m.hsdmsProgramadas),
          ambiente: porCantidad(m.ambiente, m.ambienteProgramadas),
        }
      : SIN_METAS;
  }, [metas.datos, mes]);

  // Lo editado es de un área y un mes: al cambiar de mes no se arrastra.
  const clave = `${area}|${anio}|${mes}`;
  const editadas = cambios?.clave === clave ? cambios.metas : null;
  const actuales = editadas ?? guardadas;

  const guardar = async (restoDelAnio: boolean): Promise<string | null> => {
    setGuardando(true);
    // Una charla que se quitó del catálogo ya no se puede guardar como meta.
    const vigentes = new Set((catalogo.datos ?? []).map((c) => c._id));
    const r = await charlasAdapter.guardarMeta({
      area,
      anio,
      mes,
      pgr: actuales.pgr.filter((c) => vigentes.has(c.charlaId)),
      hsdms: totalDe(actuales.hsdms),
      ambiente: totalDe(actuales.ambiente),
      hsdmsProgramadas: actuales.hsdms.programadas.flatMap((p) => p.charlaId ?? []),
      ambienteProgramadas: actuales.ambiente.programadas.map((p) => p.tema),
      restoDelAnio,
    });
    setGuardando(false);
    if (!r.ok) return r.error;
    setCambios(null);
    metas.recargar();
    return null;
  };

  return {
    charlas: catalogo.datos ?? [],
    hojas: hojas.datos ?? [],
    grupos,
    metas: actuales,
    hayCambios: editadas !== null,
    cambiar: (parte: Partial<Metas>) => setCambios({ clave, metas: { ...actuales, ...parte } }),
    guardar,
    guardando,
    cargando: catalogo.cargando || metas.cargando,
    error: catalogo.error ?? metas.error,
  };
}
