"use client";

import { useState } from "react";
import { charlasAdapter } from "../../infrastructure/adapters/charlasAdapter";
import type { Charla, Material, TipoConCatalogo } from "../../domain/models/charla";
import { useCatalogo } from "./useVistasDeCharlas";

const MAXIMO_BYTES = 10 * 1024 * 1024;

/** El catálogo de un tipo de charla y la carga de su material. */
export function useMaterial(tipo: TipoConCatalogo) {
  const { datos, error, cargando, recargar } = useCatalogo(tipo);
  const [ocupado, setOcupado] = useState(false);

  const hacer = async (
    accion: () => Promise<{ ok: true; datos: unknown } | { ok: false; error: string }>,
  ): Promise<string | null> => {
    setOcupado(true);
    const r = await accion();
    setOcupado(false);
    if (!r.ok) return r.error;
    recargar();
    return null;
  };

  const guardarMaterial = (charla: Charla, material: Material) =>
    hacer(() => charlasAdapter.actualizarCharla(charla._id, { material }));

  return {
    charlas: datos ?? [],
    error,
    cargando,
    ocupado,
    recargar,
    agregar: (nueva: { titulo: string; detalle?: string; pgrId?: string; actividadId?: string }) =>
      hacer(() => charlasAdapter.crearCharla({ tipo, ...nueva })),
    editar: (id: string, cambios: { titulo?: string; detalle?: string }) =>
      hacer(() => charlasAdapter.actualizarCharla(id, cambios)),
    quitar: (id: string) => hacer(() => charlasAdapter.darDeBajaCharla(id)),
    guardarEnlace: (charla: Charla, url: string) => guardarMaterial(charla, { modo: "enlace", url: url.trim() }),

    /** Sube el PDF y, si se guardó bien, lo deja como material de la charla. */
    subirArchivo: async (charla: Charla, archivo: File): Promise<string | null> => {
      if (archivo.type !== "application/pdf") return "El material tiene que ser un PDF.";
      if (archivo.size > MAXIMO_BYTES) return "El PDF pesa más de 10 MB. Súbalo a SharePoint y pegue el enlace.";
      const datosForm = new FormData();
      datosForm.append("file", archivo);
      setOcupado(true);
      const subida = await charlasAdapter.subirMaterial(datosForm);
      if (!subida.ok) {
        setOcupado(false);
        return subida.error;
      }
      return guardarMaterial(charla, {
        modo: "archivo",
        url: subida.datos.url,
        nombre: archivo.name,
        peso: archivo.size,
      });
    },
    urlDelQr: charlasAdapter.urlDelQr,
    direccion: (codigo: string) => `/api/forms/charlas/material/${codigo}`,
  };
}
