"use client";

import { useSearchParams } from "next/navigation";
import { hoyEnBolivia, mesDeDia, type Mes } from "../../domain/models/charla";

/** El mes que viene en la dirección (`?anio=2027&mes=1`) o, si no, el actual. */
export function useMesDeLaDireccion(): { mes: Mes; esElActual: boolean } {
  const params = useSearchParams();
  const actual = mesDeDia(hoyEnBolivia());
  const anio = Number(params.get("anio"));
  const mes = Number(params.get("mes"));
  const valido = Number.isInteger(anio) && anio >= 2020 && anio <= 2100 && Number.isInteger(mes) && mes >= 1 && mes <= 12;
  const elegido = valido ? { anio, mes } : actual;
  return { mes: elegido, esElActual: elegido.anio === actual.anio && elegido.mes === actual.mes };
}
