"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useConsulta } from "@/hooks/useConsulta";
import { graficosHerramientasAdapter as adapter } from "../../infrastructure/adapters/graficosHerramientasAdapter";
import { comoConsulta, filtrosDesde, type FiltrosDeGraficos } from "../../domain/models/graficos";

/** Los filtros (en la dirección), los gráficos del mes y el detalle del área abierta. */
export function useGraficosHerramientas() {
  const router = useRouter();
  const ruta = usePathname();
  const params = useSearchParams();
  const filtros = useMemo(() => filtrosDesde(params, new Date()), [params]);
  const areaDetalle = params.get("areaDetalle") ?? "";

  const ir = useCallback(
    (f: FiltrosDeGraficos, detalle: string) =>
      router.replace(`${ruta}?${comoConsulta({ ...f, areaDetalle: detalle })}`, { scroll: false }),
    [router, ruta],
  );

  const filtrar = useCallback(
    // Otra superintendencia deja sin sentido el área elegida.
    (cambio: Partial<FiltrosDeGraficos>) =>
      ir({ ...filtros, ...("superintendencia" in cambio ? { area: "" } : {}), ...cambio }, ""),
    [filtros, ir],
  );
  const abrirArea = useCallback((area: string) => ir(filtros, area), [filtros, ir]);

  const clave = comoConsulta({ ...filtros });
  const graficos = useConsulta(clave, () => adapter.graficos(filtros));
  const detalle = useConsulta(areaDetalle ? `${clave}|${areaDetalle}` : "", () =>
    adapter.detalle(filtros, areaDetalle),
  );

  return {
    filtros,
    filtrar,
    graficos,
    detalle,
    areaDetalle,
    abrirArea,
    descargarExcel: () => adapter.descargarExcel(filtros),
    descargarPdf: () => adapter.descargarPdf(filtros),
    descargarInspeccion: adapter.descargarInspeccion,
  };
}
