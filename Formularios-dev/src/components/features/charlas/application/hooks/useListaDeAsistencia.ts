"use client";

import { useCallback, useState } from "react";
import { charlasAdapter } from "../../infrastructure/adapters/charlasAdapter";
import type { CierreDeLista, DatosContratista } from "../../domain/models/charla";
import { useLista } from "./useVistasDeCharlas";

/** Una lista de asistencia abierta: firmar, quitar, cerrar, anular y exportar. */
export function useListaDeAsistencia(id: string) {
  const { datos, error, cargando, recargar } = useLista(id);
  const [ocupado, setOcupado] = useState(false);

  /** Hace algo con la lista y la vuelve a traer. Devuelve el error, o `null`. */
  const hacer = useCallback(
    async (accion: () => Promise<{ ok: true } | { ok: false; error: string }>): Promise<string | null> => {
      setOcupado(true);
      const r = await accion();
      setOcupado(false);
      // También al fallar: si la cerraron en otra tablet, la pantalla se entera.
      recargar();
      return r.ok ? null : r.error;
    },
    [recargar],
  );

  return {
    lista: datos,
    error,
    cargando,
    ocupado,
    recargar,
    firmar: (datosFirma: { persona?: string; contratista?: DatosContratista; firma: string }) =>
      hacer(() => charlasAdapter.firmarLista(id, datosFirma)),
    quitar: (firmaId: string, motivo: string) => hacer(() => charlasAdapter.quitarFirma(id, firmaId, motivo)),
    cerrar: (cierre: CierreDeLista) => hacer(() => charlasAdapter.cerrarLista(id, cierre)),
    anular: (motivo: string) => hacer(() => charlasAdapter.anularLista(id, motivo)),
    descargar: async (formato: "excel" | "pdf"): Promise<string | null> => {
      try {
        await charlasAdapter.descargarLista(id, formato);
        return null;
      } catch {
        return "No se pudo descargar la lista. Intente de nuevo.";
      }
    },
    urlDelQr: datos?.difusion.charlaId ? () => charlasAdapter.urlDelQr(datos.difusion.charlaId as string) : null,
  };
}
