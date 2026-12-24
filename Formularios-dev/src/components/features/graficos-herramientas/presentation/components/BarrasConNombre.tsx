"use client";

import type { ReactNode } from "react";
import { Box, Typography, useTheme } from "@mui/material";
import { coloresDeGraficos } from "@/styles/coloresDeGraficos";

export interface Barra {
  clave: string;
  nombre: ReactNode;
  valor: number;
  /** Por defecto, el color principal de los gráficos. */
  color?: string;
}

/** Una barra por fila con su nombre arriba y su número al lado: se lee sin pasar el mouse. */
export function BarrasConNombre({ barras }: { barras: Barra[] }) {
  const { palette } = useTheme();
  const { principal } = coloresDeGraficos(palette.mode);
  const maximo = Math.max(1, ...barras.map((b) => b.valor));
  return (
    <Box component="ul" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gap: 1.5 }}>
      {barras.map((b) => (
        <Box component="li" key={b.clave}>
          <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, mb: 0.5 }}>
            <Typography variant="body2" component="div" sx={{ minWidth: 0, overflowWrap: "anywhere" }}>
              {b.nombre}
            </Typography>
            <Typography variant="body2" fontWeight={700}>
              {b.valor}
            </Typography>
          </Box>
          <Box aria-hidden sx={{ height: 8, bgcolor: "action.hover", borderRadius: "0 4px 4px 0" }}>
            <Box
              sx={{
                height: 1,
                width: `${(b.valor / maximo) * 100}%`,
                bgcolor: b.color ?? principal,
                borderRadius: "0 4px 4px 0",
              }}
            />
          </Box>
        </Box>
      ))}
    </Box>
  );
}
