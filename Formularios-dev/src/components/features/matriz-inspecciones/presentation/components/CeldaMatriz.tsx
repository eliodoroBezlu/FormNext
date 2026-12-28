"use client";

import { Box, ButtonBase, Typography } from "@mui/material";
import { Check, PriorityHigh } from "@mui/icons-material";

interface Props {
  etiqueta: string;
  marcada: boolean;
  /** Se cambió y todavía no se guarda. */
  cambiada: boolean;
  /** No coincide con el inventario. */
  porRevisar: boolean;
  /** `null` si sus equipos no están en el inventario. */
  equipos: number | null;
  onAlternar: () => void;
}

/** Un área en una inspección: le toca, o queda libre. */
export function CeldaMatriz({ etiqueta, marcada, cambiada, porRevisar, equipos, onAlternar }: Props) {
  return (
    <ButtonBase
      onClick={onAlternar}
      aria-pressed={marcada}
      aria-label={`${etiqueta}: ${marcada ? "le toca" : "libre"}${porRevisar ? ", no coincide con el inventario" : ""}`}
      sx={(theme) => ({
        position: "relative",
        width: "100%",
        height: 48,
        flexDirection: "column",
        borderRadius: 1,
        lineHeight: 1.15,
        bgcolor: marcada ? "primary.main" : "transparent",
        color: marcada ? "primary.contrastText" : "text.secondary",
        outline: cambiada ? `3px solid ${theme.palette.info.light}` : "none",
        "&:hover": { bgcolor: marcada ? "primary.dark" : "action.hover" },
        "&:focus-visible": { outline: `3px solid ${theme.palette.info.main}`, outlineOffset: 2 },
      })}
    >
      {marcada ? (
        <Check sx={{ fontSize: 20 }} />
      ) : (
        <Typography component="span" variant="body2" lineHeight={1.15}>
          Libre
        </Typography>
      )}
      {equipos !== null && (
        <Typography component="span" sx={{ fontSize: 13, lineHeight: 1.15, fontWeight: marcada ? 600 : 400 }}>
          {equipos} eq.
        </Typography>
      )}
      {porRevisar && (
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            top: -5,
            right: -4,
            width: 20,
            height: 20,
            borderRadius: "50%",
            display: "grid",
            placeItems: "center",
            bgcolor: "warning.main",
            color: "warning.contrastText",
          }}
        >
          <PriorityHigh sx={{ fontSize: 14 }} />
        </Box>
      )}
    </ButtonBase>
  );
}
