"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { charlasAdapter } from "../../infrastructure/adapters/charlasAdapter";
import type { DatosParaEmpezar } from "../../domain/models/charla";

const CLAVE = "charlas.empezar";

interface Recordado {
  lugar: string;
  organizador: string;
  organizadorPersona?: string;
}

/** Lo que se escribió la última vez en esta tablet: casi siempre es lo mismo. */
export function ultimoLugarYOrganizador(): Recordado {
  try {
    const r = JSON.parse(localStorage.getItem(CLAVE) ?? "{}") as Partial<Recordado>;
    return { lugar: r.lugar ?? "", organizador: r.organizador ?? "", organizadorPersona: r.organizadorPersona };
  } catch {
    return { lugar: "", organizador: "" };
  }
}

/** Abre la lista de asistencia de una charla y lleva a ella. */
export function useEmpezarLista() {
  const router = useRouter();
  const [empezando, setEmpezando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const empezar = async (datos: DatosParaEmpezar) => {
    setEmpezando(true);
    setError(null);
    const r = await charlasAdapter.empezarLista(datos);
    if (!r.ok) {
      setError(r.error);
      setEmpezando(false);
      return;
    }
    const { lugar, organizador, organizadorPersona } = datos;
    localStorage.setItem(CLAVE, JSON.stringify({ lugar, organizador, organizadorPersona }));
    router.push(`/dashboard/charlas/${r.datos._id}`);
  };

  return { empezar, empezando, error, limpiarError: () => setError(null) };
}
