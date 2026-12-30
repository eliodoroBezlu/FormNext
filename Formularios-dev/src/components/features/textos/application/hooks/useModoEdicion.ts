"use client";

import { useSyncExternalStore } from "react";
import type { ClaveDeTexto } from "../../domain/models/textos";

/**
 * «Editar textos»: con el modo activo aparece un lápiz junto a cada texto que se
 * puede cambiar. Es de esta pestaña y se apaga al recargar o al salir.
 */
interface Modo {
  activo: boolean;
  /** El texto que se está cambiando. */
  abierto: ClaveDeTexto | null;
}

const APAGADO: Modo = { activo: false, abierto: null };
let modo = APAGADO;
const oyentes = new Set<() => void>();

const poner = (nuevo: Modo) => {
  modo = nuevo;
  oyentes.forEach((avisar) => avisar());
};
const suscribir = (avisar: () => void) => {
  oyentes.add(avisar);
  return () => oyentes.delete(avisar);
};

export const activarEdicion = (activo: boolean): void => {
  if (activo !== modo.activo) poner({ activo, abierto: null });
};
export const abrirEditor = (abierto: ClaveDeTexto | null): void => poner({ ...modo, abierto });

export const useModoEdicion = (): Modo =>
  useSyncExternalStore(
    suscribir,
    () => modo,
    () => APAGADO,
  );
