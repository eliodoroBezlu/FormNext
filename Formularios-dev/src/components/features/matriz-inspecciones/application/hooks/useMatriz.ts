"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { matrizAdapter } from "../../infrastructure/adapters/matrizAdapter";
import { contarCambios, diferencias, paraGuardar, type Edicion, type Matriz } from "../../domain/models/matriz";

/** La matriz que se edita: nada se guarda hasta que se pide. */
export function useMatriz() {
  const [guardada, setGuardada] = useState<Matriz | null>(null);
  const [edicion, setEdicion] = useState<Edicion | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [version, setVersion] = useState(0);

  const recibir = useCallback((m: Matriz) => {
    setGuardada(m);
    setEdicion({ columnas: m.columnas, filas: m.filas, confirmadas: m.confirmadas });
    setError(null);
  }, []);

  useEffect(() => {
    let vigente = true;
    void matrizAdapter.obtener().then((r) => {
      if (!vigente) return;
      if (r.ok) recibir(r.datos);
      else setError(r.error);
    });
    return () => {
      vigente = false;
    };
  }, [version, recibir]);

  const cambios = useMemo(() => (guardada && edicion ? contarCambios(guardada, edicion) : 0), [guardada, edicion]);
  const revisar = useMemo(() => (guardada && edicion ? diferencias(edicion, guardada.formatos) : []), [guardada, edicion]);

  useEffect(() => {
    if (cambios === 0) return;
    const avisar = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, [cambios]);

  const editar = useCallback(
    (cambio: (e: Edicion) => Edicion) => setEdicion((actual) => (actual ? cambio(actual) : actual)),
    [],
  );

  /** Devuelve el error, o `null` si se guardó. */
  const guardar = async (): Promise<string | null> => {
    if (!guardada || !edicion) return null;
    setGuardando(true);
    const r = await matrizAdapter.guardar(paraGuardar(edicion, guardada.version));
    setGuardando(false);
    if (!r.ok) return r.error;
    recibir(r.datos);
    return null;
  };

  return {
    guardada,
    edicion,
    error,
    guardando,
    cambios,
    revisar,
    editar,
    guardar,
    deshacer: () => guardada && recibir(guardada),
    recargar: () => {
      setError(null);
      setVersion((v) => v + 1);
    },
  };
}
