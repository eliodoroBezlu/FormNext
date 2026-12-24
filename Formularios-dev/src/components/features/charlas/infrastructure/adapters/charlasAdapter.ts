import * as acciones from "@/lib/actions/charlas-actions";
import { descargarDeCharlas } from "@/lib/actions/client";
import { obtenerAreasCompletas } from "@/lib/actions/area-actions";
import { obtenerGruposResponsables } from "@/components/features/pgr/infrastructure/adapters/pgrCatalogoAdapter";
import type { Mes } from "../../domain/models/charla";

const conDatos = (ruta: string, datos: Record<string, string | number>) =>
  `${ruta}?${new URLSearchParams(Object.entries(datos).map(([k, v]) => [k, String(v)]))}`;

/** La dirección con la que se abre el sistema: va dentro del QR. */
const origen = () => window.location.origin;

/** Adaptador de las Server Actions y descargas de las charlas. */
export const charlasAdapter = {
  ...acciones,

  async areas(): Promise<string[]> {
    const areas = await obtenerAreasCompletas();
    return areas
      .filter((a) => a.activo !== false)
      .map((a) => a.nombre)
      .sort((a, b) => a.localeCompare(b, "es"));
  },

  grupos: () => obtenerGruposResponsables(),

  descargarLista: (id: string, formato: "excel" | "pdf") =>
    descargarDeCharlas(conDatos(`/listas/${id}/${formato}`, { origen: origen() })),
  descargarMes: (area: string, { anio, mes }: Mes) => descargarDeCharlas(conDatos("/mes/excel", { area, anio, mes })),
  descargarGestion: (area: string, anio: number) => descargarDeCharlas(conDatos("/gestion/excel", { area, anio })),

  /** Imagen del QR que abre el material de una charla. */
  urlDelQr: (charlaId: string) => `/api/download${conDatos(`/charlas/catalogo/${charlaId}/qr`, { origen: origen() })}`,
};
