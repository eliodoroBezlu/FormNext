"use client";

import React from "react";
import { Box, Paper, Typography } from "@mui/material";
import { Check } from "@mui/icons-material";
import { cuantasFaltan, dadasDe, nombreDelMes, type EstadoCharla } from "../../domain/models/charla";

/** Cuántas charlas se dieron de las que tocan en el mes, con una casilla por charla. */
export function Contador({ estados, mes, nota }: { estados: readonly EstadoCharla[]; mes: number; nota: string }) {
  const faltan = cuantasFaltan(estados);
  return (
    <Paper sx={{ p: { xs: 2, sm: 3 }, display: "flex", alignItems: "center", gap: 3, flexWrap: "wrap" }}>
      <Box>
        <Typography variant="h1" component="p">
          {dadasDe(estados)}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          charlas dadas en {nombreDelMes(mes).toLowerCase()}
        </Typography>
      </Box>
      <Box sx={{ display: "flex", gap: 1 }} aria-hidden>
        {estados.map((e, i) => {
          const dada = e === "dada" || e === "atrasada";
          return (
            <Box
              key={i}
              sx={{
                width: 44,
                height: 44,
                borderRadius: "12px",
                display: "grid",
                placeItems: "center",
                bgcolor: dada ? "success.main" : "transparent",
                color: "success.contrastText",
                border: dada ? "none" : "2px dashed",
                borderColor: "secondary.main",
              }}
            >
              {dada && <Check />}
            </Box>
          );
        })}
      </Box>
      <Box sx={{ flex: 1, minWidth: 220 }}>
        <Typography fontWeight={700}>
          {estados.length === 0
            ? "Este mes no tiene una cantidad configurada."
            : faltan === 0
              ? "El mes está completo."
              : faltan === 1
                ? "Falta 1 charla este mes."
                : `Faltan ${faltan} charlas este mes.`}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {nota}
        </Typography>
      </Box>
    </Paper>
  );
}
