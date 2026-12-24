"use client";

import { useCallback, useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { mensajeParaUsuario } from "@/lib/errores/mensajeParaUsuario";
import { irAlPrimerError } from "@/lib/formularios/irAlPrimerError";
import { useConfirmar } from "@/components/ui/feedback/Confirmacion";
import type { ConfigTipoEquipo } from "../../domain/models/Equipo";
import {
  caracteristicaFormNueva,
  formDesdeTipo,
  problemasDeCaracteristicas,
  tipoDesdeForm,
  tipoFormVacio,
  type TipoForm,
} from "../../domain/tiposEquipo";
import type { EdicionTipo } from "./useTiposEquipo";

interface Opciones {
  edicion: EdicionTipo;
  guardar: (tipo: ConfigTipoEquipo) => Promise<void>;
  onCerrar: () => void;
}

/**
 * El formulario de un tipo de equipo y sus características.
 *
 * Una característica que ya existe no se borra: «Quitar» la marca obsoleta
 * (deja de pedirse, los valores cargados quedan) y se puede reactivar. Solo
 * se borran las que se agregaron en esta edición y todavía no se guardaron.
 */
export function useFormularioTipo({ edicion, guardar, onCerrar }: Opciones) {
  const creando = edicion.tipo === "nuevo";
  const [iniciales] = useState<TipoForm>(() =>
    edicion.tipo === "editar" ? formDesdeTipo(edicion.config) : tipoFormVacio(),
  );
  const metodos = useForm<TipoForm>({ defaultValues: iniciales, mode: "onTouched" });
  const { control, handleSubmit, formState, getValues, setValue } = metodos;
  const filas = useFieldArray({ control, name: "campos" });
  const [problemas, setProblemas] = useState<string[]>([]);
  const [errorGuardar, setErrorGuardar] = useState<string | null>(null);
  const confirmar = useConfirmar();

  /** Al crear, la clave sigue al nombre mientras no se la cambie a mano. */
  const nombreCambiado = useCallback(
    (nombre: string, claveAnterior: string, nombreAnterior: string) => {
      if (!creando) return;
      if (!claveAnterior.trim() || claveAnterior === nombreAnterior.trim()) {
        setValue("tipo_equipo", nombre.trim(), { shouldDirty: true });
      }
    },
    [creando, setValue],
  );

  const agregar = () => filas.append(caracteristicaFormNueva());

  /** Quitar: la guardada queda obsoleta; la nueva se borra. */
  const quitar = (indice: number) => {
    const fila = getValues(`campos.${indice}`);
    if (fila.guardada) {
      setValue(`campos.${indice}.obsoleto`, !fila.obsoleto, { shouldDirty: true });
      if (!fila.obsoleto) setValue(`campos.${indice}.required`, false, { shouldDirty: true });
    } else {
      filas.remove(indice);
    }
  };

  const enviar = handleSubmit(async (f) => {
    setErrorGuardar(null);
    const tipo = tipoDesdeForm(f);
    const encontrados = problemasDeCaracteristicas(tipo.campos);
    setProblemas(encontrados);
    if (encontrados.length) return;
    try {
      await guardar(tipo);
    } catch (e) {
      setErrorGuardar(mensajeParaUsuario(e, "No se pudo guardar el tipo de equipo"));
    }
  }, () => irAlPrimerError());

  // Patrón 3: no perder lo escrito al recargar o cerrar la pestaña.
  const { isDirty, isSubmitting } = formState;
  useEffect(() => {
    if (!isDirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  const cerrar = useCallback(async () => {
    if (isSubmitting) return;
    if (
      isDirty &&
      !(await confirmar({
        titulo: "¿Descartar los cambios?",
        mensaje: "Hay cambios sin guardar en este tipo de equipo.",
        textoConfirmar: "Descartar",
        peligro: true,
      }))
    ) {
      return;
    }
    onCerrar();
  }, [confirmar, isDirty, isSubmitting, onCerrar]);

  return {
    metodos,
    creando,
    filas: filas.fields,
    mover: filas.move,
    agregar,
    quitar,
    nombreCambiado,
    problemas,
    errorGuardar,
    guardando: isSubmitting,
    enviar,
    cerrar,
  };
}
