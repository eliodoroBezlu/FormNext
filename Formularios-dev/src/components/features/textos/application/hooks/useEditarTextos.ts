"use client";

import { useEffect, useMemo, useState } from "react";
import { useConsulta } from "@/hooks/useConsulta";
import { textosAdapter } from "../../infrastructure/adapters/textosAdapter";
import {
  porGuardar,
  soloCambiados,
  textoDe,
  type ClaveDeTexto,
  type TextoConHistorial,
  type TextosCambiados,
} from "../../domain/models/textos";
import { recordarTextos } from "./useTextos";

/** Los textos que se están cambiando: nada se guarda hasta que se pide. */
export function useEditarTextos() {
  const consulta = useConsulta("textos", () => textosAdapter.conHistorial());
  const [recienGuardados, setRecienGuardados] = useState<TextoConHistorial[] | null>(null);
  const [editados, setEditados] = useState<TextosCambiados>({});
  const [guardando, setGuardando] = useState(false);

  const textos = recienGuardados ?? consulta.datos;
  const guardados = useMemo(() => soloCambiados(textos ?? []), [textos]);
  const pendientes = useMemo(() => porGuardar(guardados, editados), [guardados, editados]);

  useEffect(() => {
    if (pendientes.length === 0) return;
    const avisar = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, [pendientes.length]);

  /** Devuelve el error, o `null` si se guardó. */
  const guardar = async (): Promise<string | null> => {
    setGuardando(true);
    const r = await textosAdapter.guardar(pendientes);
    setGuardando(false);
    if (!r.ok) return r.error;
    setRecienGuardados(r.datos);
    setEditados({});
    recordarTextos(soloCambiados(r.datos));
    return null;
  };

  return {
    cargando: !textos && consulta.cargando,
    error: textos ? null : consulta.error,
    recargar: consulta.recargar,
    /** Lo que hay en el campo, aunque esté vacío. */
    valor: (clave: ClaveDeTexto) => editados[clave] ?? textoDe(guardados, clave),
    /** Lo que se vería: vacío muestra el original. */
    vista: (clave: ClaveDeTexto) => textoDe(editados[clave] === undefined ? guardados : editados, clave),
    historial: (clave: ClaveDeTexto) => textos?.find((t) => t.clave === clave)?.historial ?? [],
    cambiar: (clave: ClaveDeTexto, texto: string) => setEditados((e) => ({ ...e, [clave]: texto })),
    pendientes: pendientes.length,
    guardando,
    guardar,
    deshacer: () => setEditados({}),
  };
}
