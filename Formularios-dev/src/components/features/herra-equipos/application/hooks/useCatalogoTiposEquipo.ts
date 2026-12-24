"use client";

import { useEffect, useState } from "react";
import { listarTiposEquipoAdapter } from "../../infrastructure/adapters/catalogDataAdapter";
import type { TipoParaDato } from "../../domain/models/DatoEquipo";

/**
 * El catálogo de tipos de equipo para el constructor de plantillas. Si no se
 * puede cargar (sin permiso, sin red), queda vacío: la plantilla se edita
 * igual y los campos siguen con el llenado por etiqueta de siempre.
 */
export function useCatalogoTiposEquipo(): { tipos: TipoParaDato[]; cargado: boolean } {
  const [tipos, setTipos] = useState<TipoParaDato[]>([]);
  // Hasta que llega, no se puede decir que un tipo «no está en el catálogo».
  const [cargado, setCargado] = useState(false);
  useEffect(() => {
    let vigente = true;
    listarTiposEquipoAdapter()
      .then((t) => {
        if (!vigente) return;
        setTipos(t);
        setCargado(true);
      })
      .catch((e: unknown) => console.error("No se pudo cargar el catálogo de tipos de equipo:", e));
    return () => {
      vigente = false;
    };
  }, []);
  return { tipos, cargado };
}
