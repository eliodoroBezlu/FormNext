"use client";

import React from "react";
import { Box, IconButton, Paper, Typography } from "@mui/material";
import { Add, Close, Remove } from "@mui/icons-material";
import { claveDeProgramada, type Programada } from "../../domain/models/charla";

const MAXIMO = 31;

interface Props {
  titulo: string;
  /** Cómo se la nombra en los botones: «HSDMS», «medio ambiente». */
  nombre: string;
  programadas: readonly Programada[];
  /** Cuántas más, a elección del facilitador. */
  aEleccion: number;
  notaAEleccion: string;
  onProgramadas: (p: Programada[]) => void;
  onAEleccion: (n: number) => void;
  /** Con qué se agrega una programada. */
  children: React.ReactNode;
}

/** Lo que un área debe dar de HSDMS o medio ambiente: lo programado y lo que elige el facilitador. */
export function MetaPorCantidad({
  titulo,
  nombre,
  programadas,
  aEleccion,
  notaAEleccion,
  onProgramadas,
  onAEleccion,
  children,
}: Props) {
  const total = programadas.length + aEleccion;
  const boton = { width: 48, height: 48, border: "1px solid", borderColor: "secondary.main", borderRadius: "12px" };
  return (
    <Paper sx={{ p: 2.5 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 2, flexWrap: "wrap" }}>
        <Typography variant="h6" component="h3">
          {titulo}
        </Typography>
        <Typography variant="body2" color="text.secondary" aria-live="polite">
          {total === 1 ? "1 charla en el mes" : `${total} charlas en el mes`}
        </Typography>
      </Box>

      <Typography fontWeight={600} sx={{ mt: 1.5 }}>
        Programadas para este mes
      </Typography>
      {programadas.length === 0 && (
        <Typography variant="body2" color="text.secondary">
          Ninguna.
        </Typography>
      )}
      <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0 }}>
        {programadas.map((p) => (
          <Box component="li" key={claveDeProgramada(p)} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography sx={{ flex: 1, py: 0.75 }}>{p.tema}</Typography>
            <IconButton
              onClick={() => onProgramadas(programadas.filter((x) => x !== p))}
              aria-label={`Quitar de las programadas: ${p.tema}`}
            >
              <Close fontSize="small" />
            </IconButton>
          </Box>
        ))}
      </Box>
      <Box sx={{ mt: 1 }}>{children}</Box>

      <Typography fontWeight={600} sx={{ mt: 2.5, mb: 1 }}>
        A elección del facilitador
      </Typography>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <IconButton
          onClick={() => onAEleccion(aEleccion - 1)}
          disabled={aEleccion === 0}
          aria-label={`Quitar una charla de ${nombre} a elección`}
          sx={boton}
        >
          <Remove />
        </IconButton>
        <Typography variant="h3" component="p" fontWeight={800} sx={{ minWidth: 44, textAlign: "center" }} aria-live="polite">
          {aEleccion}
        </Typography>
        <IconButton
          onClick={() => onAEleccion(aEleccion + 1)}
          disabled={total >= MAXIMO}
          aria-label={`Agregar una charla de ${nombre} a elección`}
          sx={boton}
        >
          <Add />
        </IconButton>
        <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
          {notaAEleccion}
        </Typography>
      </Box>
    </Paper>
  );
}
