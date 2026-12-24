"use client";

import { useCallback, useEffect, useState } from "react";
import { mensajeParaUsuario } from "@/lib/errores/mensajeParaUsuario";
import type { ConfigTipoEquipo } from "../../domain/models/Equipo";
import { nombreDeTipo } from "../../domain/tiposEquipo";
import {
  contarEquiposPorTipo,
  darDeBajaTipo,
  guardarTipo,
  listarTipos,
} from "../../infrastructure/adapters/tiposEquipoAdapter";
import type { Severidad } from "./useInventarioEquipos";

/** Qué se está editando: un tipo existente o uno nuevo. */
export type EdicionTipo = { tipo: "nuevo" } | { tipo: "editar"; config: ConfigTipoEquipo };

/**
 * El catálogo de tipos de equipo: la lista (con cuántos equipos tiene cada
 * uno), alta y edición de un tipo con sus características, y baja.
 */
export function useTiposEquipo() {
  const [tipos, setTipos] = useState<ConfigTipoEquipo[]>([]);
  const [equiposPorTipo, setEquiposPorTipo] = useState<Record<string, number>>({});
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [edicion, setEdicion] = useState<EdicionTipo | null>(null);
  const [aviso, setAviso] = useState<{ mensaje: string; severidad: Severidad } | null>(null);

  const avisar = useCallback((mensaje: string, severidad: Severidad) => setAviso({ mensaje, severidad }), []);

  const cargar = () => Promise.all([listarTipos(), contarEquiposPorTipo().catch(() => ({}))]);

  const recargar = useCallback(async () => {
    try {
      const [lista, cuenta] = await cargar();
      setTipos(lista);
      setEquiposPorTipo(cuenta);
      setError(null);
    } catch (e) {
      setError(mensajeParaUsuario(e, "No se pudieron cargar los tipos de equipo"));
    }
  }, []);

  useEffect(() => {
    let vigente = true;
    cargar()
      .then(([lista, cuenta]) => {
        if (!vigente) return;
        setTipos(lista);
        setEquiposPorTipo(cuenta);
      })
      .catch((e: unknown) => {
        if (vigente) setError(mensajeParaUsuario(e, "No se pudieron cargar los tipos de equipo"));
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, []);

  /** Guarda el tipo del diálogo; los errores los muestra el diálogo. */
  const guardar = useCallback(
    async (tipo: ConfigTipoEquipo) => {
      const existente = edicion?.tipo === "editar";
      const guardado = await guardarTipo(tipo, existente);
      avisar(`Se guardó el tipo «${nombreDeTipo(guardado)}»`, "success");
      setEdicion(null);
      await recargar();
    },
    [edicion, avisar, recargar],
  );

  const darDeBaja = useCallback(
    async (tipo: ConfigTipoEquipo) => {
      try {
        await darDeBajaTipo(tipo.tipo_equipo);
        avisar(`Se dio de baja «${nombreDeTipo(tipo)}»`, "success");
        await recargar();
      } catch (e) {
        avisar(mensajeParaUsuario(e, "No se pudo dar de baja el tipo"), "error");
      }
    },
    [avisar, recargar],
  );

  return {
    tipos,
    equiposPorTipo,
    cargando,
    error,
    edicion,
    nuevo: () => setEdicion({ tipo: "nuevo" }),
    editar: (config: ConfigTipoEquipo) => setEdicion({ tipo: "editar", config }),
    cerrarEdicion: () => setEdicion(null),
    guardar,
    darDeBaja,
    aviso,
    cerrarAviso: () => setAviso(null),
  };
}
