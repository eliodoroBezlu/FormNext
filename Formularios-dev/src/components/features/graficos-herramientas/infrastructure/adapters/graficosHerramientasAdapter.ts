import {
  obtenerDetalleDeArea,
  obtenerGraficosHerramientas,
  obtenerHistorialDeHerramienta,
} from "@/lib/actions/graficos-herramientas-actions";
import { descargarDeGraficosHerramientas, descargarPdfHerraEquipoCliente } from "@/lib/actions/client";
import { comoConsulta, type FiltrosDeGraficos } from "../../domain/models/graficos";

/** Adaptador de las Server Actions y descargas de los gráficos de herramientas. */
export const graficosHerramientasAdapter = {
  graficos: (f: FiltrosDeGraficos) => obtenerGraficosHerramientas(comoConsulta({ ...f })),
  detalle: (f: FiltrosDeGraficos, areaDetalle: string) => obtenerDetalleDeArea(comoConsulta({ ...f, areaDetalle })),
  historial: obtenerHistorialDeHerramienta,

  descargarExcel: (f: FiltrosDeGraficos) => descargarDeGraficosHerramientas(`/excel?${comoConsulta({ ...f })}`),
  descargarPdf: (f: FiltrosDeGraficos) => descargarDeGraficosHerramientas(`/pdf?${comoConsulta({ ...f })}`),
  descargarHistorial: (id: string) => descargarDeGraficosHerramientas(`/equipos/${id}/excel`),
  descargarInspeccion: (id: string) => descargarPdfHerraEquipoCliente(id),
};
