"use client";

import { useEffect, useMemo, useState } from "react";
import { dashboardAdapter } from "../../infrastructure/adapters/dashboardAdapter";
import {
  plantillasConCobertura,
  type CoberturaDelMes,
  type PlantillaParaCobertura,
} from "../../domain/models/cobertura";

interface Estado {
  clave: string | null;
  coberturas: Record<string, CoberturaDelMes>;
  error: string | null;
}

/**
 * La cobertura del mes de cada plantilla mensual en un área: qué equipos
 * faltan inspeccionar. Solo con `activo` (vista «Por área», con área y mes).
 * Lo pintado vale para la combinación de filtros `clave`; mientras no
 * coincida con la pedida, se está cargando.
 */
export function useCoberturaDelArea<T extends PlantillaParaCobertura>(datos: {
  plantillas: readonly T[];
  area: string | null;
  anio: number;
  mes: number | null;
}) {
  const { plantillas, area, anio, mes } = datos;
  const conCobertura = useMemo(() => plantillasConCobertura(plantillas), [plantillas]);
  const activo = Boolean(area) && mes !== null && conCobertura.length > 0;
  const clave = activo ? `${area}|${anio}|${mes}|${conCobertura.map((p) => p.code).join(",")}` : null;
  const [estado, setEstado] = useState<Estado>({ clave: null, coberturas: {}, error: null });

  useEffect(() => {
    if (!clave || !area || mes === null) return;
    let vigente = true;
    Promise.all(
      conCobertura.map((p) => dashboardAdapter.getCobertura({ templateCode: p.code, area, anio, mes })),
    ).then((respuestas) => {
      if (!vigente) return;
      const coberturas: Record<string, CoberturaDelMes> = {};
      let error: string | null = null;
      respuestas.forEach((r, i) => {
        if (!r.ok) error ??= r.error;
        else if (r.cobertura.aplica) coberturas[conCobertura[i].code] = r.cobertura;
      });
      setEstado({ clave, coberturas, error });
    });
    return () => {
      vigente = false;
    };
  }, [clave, conCobertura, area, anio, mes]);

  const vigenteParaLaClave = activo && estado.clave === clave;
  return {
    /** Plantillas mensuales: pueden tener pendientes aunque no tengan inspecciones. */
    plantillasConCobertura: activo ? conCobertura : [],
    coberturas: vigenteParaLaClave ? estado.coberturas : {},
    cargando: activo && estado.clave !== clave,
    error: vigenteParaLaClave ? estado.error : null,
  };
}
