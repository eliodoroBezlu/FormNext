"use client";

import { useCallback, useEffect, useState } from "react";

export type Resultado<T> = { ok: true; datos: T } | { ok: false; error: string };

interface Estado<T> {
  clave: string;
  datos: T | null;
  error: string | null;
}

/**
 * Trae datos cada vez que cambia `clave` y descarta la respuesta de una consulta
 * que ya no es la vigente. `clave` vacía: todavía no hay qué pedir.
 *
 * `cargando` solo es `true` en la primera carga de cada clave: al recargar, lo
 * que ya estaba en pantalla se queda.
 */
export function useConsulta<T>(clave: string, pedir: () => Promise<Resultado<T>>) {
  const [estado, setEstado] = useState<Estado<T>>({ clave: "", datos: null, error: null });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!clave) return;
    let vigente = true;
    void pedir().then((r) => {
      if (!vigente) return;
      setEstado((previo) =>
        r.ok
          ? { clave, datos: r.datos, error: null }
          : { clave, datos: previo.clave === clave ? previo.datos : null, error: r.error },
      );
    });
    return () => {
      vigente = false;
    };
    // `pedir` cambia en cada render; lo que identifica la consulta es la clave.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave, version]);

  const recargar = useCallback(() => setVersion((v) => v + 1), []);
  const vigente = estado.clave === clave;
  return {
    datos: vigente ? estado.datos : null,
    error: vigente ? estado.error : null,
    cargando: clave !== "" && !vigente,
    recargar,
  };
}
