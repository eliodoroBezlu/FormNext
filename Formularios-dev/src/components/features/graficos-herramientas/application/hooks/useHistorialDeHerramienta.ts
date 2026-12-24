"use client";

import { useConsulta } from "@/hooks/useConsulta";
import { graficosHerramientasAdapter as adapter } from "../../infrastructure/adapters/graficosHerramientasAdapter";

export function useHistorialDeHerramienta(id: string) {
  return {
    ...useConsulta(id, () => adapter.historial(id)),
    descargarExcel: () => adapter.descargarHistorial(id),
    descargarInspeccion: adapter.descargarInspeccion,
  };
}
