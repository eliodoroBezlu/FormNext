"use client";

import { Box, Typography } from "@mui/material";
import { useWatch, type Control } from "react-hook-form";
import { EstadoChip } from "@/components/ui/feedback/EstadoChip";
import type { EquipoBackend } from "@/lib/actions/equipo-actions";
import { avisoDeCriticas, type FormDataHerraEquipos } from "../types/IProps";
import { useInspeccionDeEquipo } from "../presentation/context/InspeccionDeEquipoContext";

interface NotasDelControlProps {
  control: Control<FormDataHerraEquipos>;
  equipos?: EquipoBackend[];
  /** En el paso de las preguntas: dice cuáles son críticas. */
  conPreguntas: boolean;
}

/** Cada cuánto se inspecciona el equipo y qué preguntas son críticas. */
export function NotasDelControl({ control, equipos, conPreguntas }: NotasDelControlProps) {
  const { conControl, criticas, porConclusion, frecuenciaDelFormulario, frecuencias } = useInspeccionDeEquipo();
  const equipoId = useWatch({ control, name: "equipo_id" });
  if (!conControl) return null;

  const delEquipo = equipoId
    ? (frecuencias[equipoId] ?? equipos?.find((e) => e._id === equipoId)?.frecuencia_inspeccion)
    : undefined;
  const frecuencia =
    delEquipo === "parada-de-planta"
      ? "solo en parada de planta"
      : (frecuenciaDelFormulario ?? (delEquipo === "cotidiano" ? "uso continuo" : null));
  const aviso = conPreguntas ? avisoDeCriticas(criticas, porConclusion) : null;
  if (!frecuencia && !aviso) return null;

  return (
    <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", alignItems: "center" }}>
      {frecuencia && <EstadoChip etiqueta={`Frecuencia: ${frecuencia}`} color="info" />}
      {aviso && <Typography variant="body2">{aviso}</Typography>}
    </Box>
  );
}
