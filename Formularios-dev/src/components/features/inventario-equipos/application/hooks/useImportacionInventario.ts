"use client";

import { useCallback, useState } from "react";
import { mensajeParaUsuario } from "@/lib/errores/mensajeParaUsuario";
import { importarInventario, type MigracionResultado } from "../../infrastructure/adapters/inventarioAdapter";
import type { Severidad } from "./useInventarioEquipos";

/** El Excel a importar: uno subido, o el `Inventario.xlsx` del servidor. */
type Origen = { archivo: File | undefined; nombre: string };

/**
 * Importar el Excel en dos pasos, ahora que el sistema es la fuente de la
 * verdad y una hoja vieja puede pisar lo cargado en pantalla:
 *
 *   1. **Vista previa**: el backend simula y dice qué crearía, qué cambiaría
 *      (campo por campo), qué tipos y características nuevas registraría y
 *      qué responsables no están en el padrón. No escribe nada.
 *   2. **Aplicar**: recién entonces importa; antes, el backend respalda el
 *      inventario y devuelve dónde.
 */
export function useImportacionInventario({
  avisar,
  alAplicar,
}: {
  avisar: (mensaje: string, severidad: Severidad) => void;
  /** Para recargar la lista y los catálogos después de importar. */
  alAplicar: () => Promise<void>;
}) {
  const [origen, setOrigen] = useState<Origen | null>(null);
  const [vistaPrevia, setVistaPrevia] = useState<MigracionResultado | null>(null);
  const [resultado, setResultado] = useState<MigracionResultado | null>(null);
  const [trabajando, setTrabajando] = useState(false);

  /** Paso 1: simula la importación y abre la vista previa. */
  const previsualizar = useCallback(
    async (archivo?: File) => {
      const nuevo = { archivo, nombre: archivo?.name ?? "Inventario.xlsx (servidor)" };
      setOrigen(nuevo);
      setVistaPrevia(null);
      setResultado(null);
      setTrabajando(true);
      try {
        setVistaPrevia(await importarInventario(archivo, true));
      } catch (e) {
        setOrigen(null);
        avisar(mensajeParaUsuario(e, "No se pudo leer el Excel"), "error");
      } finally {
        setTrabajando(false);
      }
    },
    [avisar],
  );

  /** Paso 2: importa de verdad lo que se vio en la vista previa. */
  const aplicar = useCallback(async () => {
    if (!origen) return;
    setTrabajando(true);
    try {
      const r = await importarInventario(origen.archivo, false);
      setResultado(r);
      setVistaPrevia(null);
      await alAplicar();
      avisar(
        r.exito
          ? `Importación lista: ${r.creados} creados, ${r.actualizados} actualizados`
          : "La importación no se completó",
        r.exito ? "success" : "error",
      );
    } catch (e) {
      avisar(mensajeParaUsuario(e, "No se pudo importar el Excel"), "error");
    } finally {
      setTrabajando(false);
    }
  }, [origen, alAplicar, avisar]);

  const cerrar = useCallback(() => {
    if (trabajando) return;
    setOrigen(null);
    setVistaPrevia(null);
    setResultado(null);
  }, [trabajando]);

  return {
    abierto: !!origen,
    nombreArchivo: origen?.nombre ?? "",
    vistaPrevia,
    resultado,
    trabajando,
    previsualizar,
    aplicar,
    cerrar,
  };
}
