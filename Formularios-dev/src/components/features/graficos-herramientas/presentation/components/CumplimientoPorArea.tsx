"use client";

import { Box, ButtonBase, Typography, useTheme } from "@mui/material";
import { ChevronRight } from "@mui/icons-material";
import { coloresDeGraficos } from "@/styles/coloresDeGraficos";
import type { GraficosHerramientas } from "../../domain/models/graficos";
import { SinDatos } from "./Bloque";

interface Props {
  areas: GraficosHerramientas["porArea"];
  elegida: string;
  onElegir: (area: string) => void;
}

/** Inspeccionadas y atrasadas de cada área; al tocar una se abre su detalle. */
export function CumplimientoPorArea({ areas, elegida, onElegir }: Props) {
  const { palette } = useTheme();
  const { principal, atraso } = coloresDeGraficos(palette.mode);
  if (areas.length === 0) return <SinDatos>Este mes no había herramientas por inspeccionar.</SinDatos>;
  const maximo = Math.max(...areas.map((a) => a.inspeccionadas + a.atrasadas));

  return (
    <>
      <Box sx={{ display: "flex", gap: 2.5, mb: 1.5 }}>
        {(
          [
            ["Inspeccionadas", principal],
            ["Atrasadas", atraso],
          ] as const
        ).map(([nombre, color]) => (
          <Box key={nombre} sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
            <Box aria-hidden sx={{ width: 12, height: 12, borderRadius: 0.5, bgcolor: color }} />
            <Typography variant="body2">{nombre}</Typography>
          </Box>
        ))}
      </Box>
      <Box sx={{ maxHeight: 420, overflowY: "auto" }}>
        {areas.map((a) => (
          <ButtonBase
            key={a.area}
            onClick={() => onElegir(a.area)}
            aria-pressed={elegida === a.area}
            sx={(theme) => ({
              display: "block",
              width: "100%",
              textAlign: "left",
              px: 1,
              py: 1,
              borderRadius: 1,
              bgcolor: elegida === a.area ? "action.selected" : "transparent",
              "&:hover": { bgcolor: "action.hover" },
              "&:focus-visible": { outline: `2px solid ${theme.palette.primary.main}`, outlineOffset: -2 },
            })}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
              <Typography variant="body2" sx={{ flex: 1, minWidth: 0 }}>
                {a.area}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>{a.inspeccionadas}</strong> inspeccionadas · <strong>{a.atrasadas}</strong> atrasadas
              </Typography>
              <ChevronRight fontSize="small" color="action" />
            </Box>
            <Box aria-hidden sx={{ display: "flex", gap: "2px", height: 10 }}>
              {a.inspeccionadas > 0 && (
                <Box
                  sx={{
                    width: `${(a.inspeccionadas / maximo) * 100}%`,
                    bgcolor: principal,
                    borderRadius: a.atrasadas > 0 ? 0 : "0 4px 4px 0",
                  }}
                />
              )}
              {a.atrasadas > 0 && (
                <Box sx={{ width: `${(a.atrasadas / maximo) * 100}%`, bgcolor: atraso, borderRadius: "0 4px 4px 0" }} />
              )}
            </Box>
          </ButtonBase>
        ))}
      </Box>
    </>
  );
}
