"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { charlasAdapter } from "../../infrastructure/adapters/charlasAdapter";
import type { DatosParaEmpezar } from "../../domain/models/charla";

const CLAVE = "charlas.empezar";

interface Recordado {
  organizador: string;
  organizadorPersona?: string;
}

/** Quién dio la última charla en esta tablet: casi siempre es la misma persona. */
export function ultimoOrganizador(): Recordado {
  try {
    const r = JSON.parse(localStorage.getItem(CLAVE) ?? "{}") as Partial<Recordado>;
    return { organizador: r.organizador ?? "", organizadorPersona: r.organizadorPersona };
  } catch {
    return { organizador: "" };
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
    const { organizador, organizadorPersona } = datos;
    localStorage.setItem(CLAVE, JSON.stringify({ organizador, organizadorPersona }));
    router.push(`/dashboard/charlas/${r.datos._id}`);
  };

  return { empezar, empezando, error, limpiarError: () => setError(null) };
}
