"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { textosAdapter } from "../../infrastructure/adapters/textosAdapter";
import { textoDe, type ClaveDeTexto, type TextosCambiados } from "../../domain/models/textos";

const CLAVE = "textos.cambiados";
const EVENTO = "textos-actualizados";
const NINGUNO: TextosCambiados = {};

// `useSyncExternalStore` compara por identidad: el mismo texto crudo tiene que
// dar siempre el mismo objeto.
let memo: { crudo: string; valor: TextosCambiados } | null = null;

const leer = (): TextosCambiados => {
  try {
    const crudo = window.localStorage.getItem(CLAVE);
    if (!crudo) return NINGUNO;
    if (memo?.crudo !== crudo) memo = { crudo, valor: JSON.parse(crudo) as TextosCambiados };
    return memo.valor;
  } catch {
    return NINGUNO;
  }
};

const suscribir = (avisar: () => void) => {
  window.addEventListener(EVENTO, avisar);
  window.addEventListener("storage", avisar);
  return () => {
    window.removeEventListener(EVENTO, avisar);
    window.removeEventListener("storage", avisar);
  };
};

export const recordarTextos = (textos: TextosCambiados): void => {
  try {
    const nuevo = JSON.stringify(textos);
    if (window.localStorage.getItem(CLAVE) === nuevo) return;
    window.localStorage.setItem(CLAVE, nuevo);
    window.dispatchEvent(new Event(EVENTO));
  } catch {
    // Sin almacenamiento se ven los originales.
  }
};

/**
 * El texto de una clave: el que puso administración o el original. Se pinta con
 * los de la última vez, para que no cambien a la vista, y se actualizan detrás.
 */
export function useTextos(): (clave: ClaveDeTexto) => string {
  const cambiados = useSyncExternalStore(suscribir, leer, () => NINGUNO);

  useEffect(() => {
    void textosAdapter.obtener().then((r) => {
      if (r.ok) recordarTextos(r.datos);
    });
  }, []);

  return useCallback((clave: ClaveDeTexto) => textoDe(cambiados, clave), [cambiados]);
}
