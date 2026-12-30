"use client";

import { useCallback, useSyncExternalStore } from "react";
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

/** Con cuánta separación se vuelven a pedir al cambiar de pantalla. */
const CADA_CUANTO = 60_000;
let ultimaVez = 0;

/** Trae los textos cambiados. La llama la plantilla del panel, no cada texto. */
export const actualizarTextos = (): void => {
  if (Date.now() - ultimaVez < CADA_CUANTO) return;
  ultimaVez = Date.now();
  void textosAdapter.obtener().then((r) => {
    if (r.ok) recordarTextos(r.datos);
    else ultimaVez = 0;
  });
};

/**
 * El texto de una clave: el que puso administración o el original. Se pinta con
 * los de la última vez, para que no cambien a la vista (`actualizarTextos`).
 */
export function useTextos(): (clave: ClaveDeTexto) => string {
  const cambiados = useSyncExternalStore(suscribir, leer, () => NINGUNO);
  return useCallback((clave: ClaveDeTexto) => textoDe(cambiados, clave), [cambiados]);
}
