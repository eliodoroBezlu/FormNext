"use client";

import { useEffect, useState } from "react";
import { charlasAdapter } from "../../infrastructure/adapters/charlasAdapter";
import { hoyEnBolivia, type ActividadPgr } from "../../domain/models/charla";
import { useConsulta } from "@/hooks/useConsulta";

/** Actividades de los PGR aprobados de una gestión que contienen un texto. */
export function useActividadesPgr(texto: string, activo: boolean) {
  const anio = Number(hoyEnBolivia().slice(0, 4));
  const [q, setQ] = useState(texto);
  useEffect(() => {
    const espera = setTimeout(() => setQ(texto.trim()), 300);
    return () => clearTimeout(espera);
  }, [texto]);
  const { datos, error, cargando } = useConsulta<ActividadPgr[]>(activo ? `actividades|${anio}|${q}` : "", () =>
    charlasAdapter.buscarActividadesPgr(anio, q),
  );
  return { actividades: datos ?? [], error, cargando, anio };
}
