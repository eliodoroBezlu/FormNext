"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { FrecuenciaDeEquipo } from "@/lib/inventario/estadoEquipo";
import { nombreDeFrecuencia, type FormTemplateHerraEquipos } from "../../types/IProps";

interface InspeccionDeEquipo {
  /**
   * El formulario inspecciona equipos del inventario: sus preguntas críticas
   * deciden si el equipo puede usarse (control inteligente).
   */
  conControl: boolean;
  /** Si aquí se pregunta la frecuencia. En un control de pre-uso no: se llena en cada uso. */
  puedePreguntarFrecuencia: boolean;
  /** «mensual», «cada 45 días»…; `null` si el formulario no tiene frecuencia. */
  frecuenciaDelFormulario: string | null;
  /** Lo respondido en esta inspección, por equipo. */
  frecuencias: Record<string, FrecuenciaDeEquipo>;
  recordarFrecuencias: (respuestas: Record<string, FrecuenciaDeEquipo>) => void;
}

const Contexto = createContext<InspeccionDeEquipo>({
  conControl: false,
  puedePreguntarFrecuencia: false,
  frecuenciaDelFormulario: null,
  frecuencias: {},
  recordarFrecuencias: () => {},
});

/** Lo que las preguntas y el paso del equipo necesitan saber de la plantilla. */
export function InspeccionDeEquipoProvider({
  template,
  children,
}: {
  template: FormTemplateHerraEquipos;
  children: ReactNode;
}) {
  const [frecuencias, setFrecuencias] = useState<Record<string, FrecuenciaDeEquipo>>({});
  const recordarFrecuencias = useCallback(
    (nuevas: Record<string, FrecuenciaDeEquipo>) => setFrecuencias((f) => ({ ...f, ...nuevas })),
    [],
  );
  // Lo mismo que mira el servidor: los tipos del catálogo que ofrece la plantilla.
  const conControl = (template.tiposEquipo?.length ?? 0) > 0;

  const valor = useMemo(
    () => ({
      conControl,
      puedePreguntarFrecuencia: conControl && template.controlDeUsos?.activo !== true,
      frecuenciaDelFormulario: nombreDeFrecuencia(template.frecuencia),
      frecuencias,
      recordarFrecuencias,
    }),
    [conControl, template.controlDeUsos?.activo, template.frecuencia, frecuencias, recordarFrecuencias],
  );
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export const useInspeccionDeEquipo = () => useContext(Contexto);
