"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Box, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";

interface Props {
  titulo: ReactNode;
  detalle: ReactNode;
  icono: ReactNode;
  color: string;
  /** Sin dirección es solo una muestra (Configuración › Textos). */
  href?: string;
}

/** En el celular, para que entren dos por fila. La muestra usa este: es donde menos cabe. */
const LADO_CELULAR = 170;
const LADO = 180;

/** Un servicio del inicio. El texto se ve del mismo tamaño en cualquier pantalla. */
export function BurbujaServicio({ titulo, detalle, icono, color, href }: Props) {
  return (
    <Box
      {...(href && { component: Link, href })}
      sx={[
        {
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          width: href ? { xs: LADO_CELULAR, sm: LADO } : LADO_CELULAR,
          height: href ? { xs: LADO_CELULAR, sm: LADO } : LADO_CELULAR,
          borderRadius: "50%",
          border: "2px solid",
          borderColor: (theme) => alpha(theme.palette.primary.main, 0.2),
          color: "primary.main",
          bgcolor: "background.paper",
          boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.02)",
          textDecoration: "none",
          textAlign: "center",
          p: "14px",
          "& svg": { width: 38, height: 38 },
        },
        !!href && {
          cursor: "pointer",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          "& svg": { width: 38, height: 38, transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)" },
          "&:hover": {
            transform: "scale(1.04) translateY(-4px)",
            boxShadow: (theme) => `0px 10px 20px ${alpha(theme.palette.primary.main, 0.12)}`,
            borderColor: "primary.main",
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
            "& svg": { transform: "scale(1.08)" },
          },
        },
      ]}
    >
      <Box sx={{ display: "flex", mb: "6px" }}>{icono}</Box>
      {/* `caption` y no `body1`: ese cambia de tamaño en el celular y tapaba el de aquí. */}
      <Typography
        variant="caption"
        sx={{ fontSize: 13, fontWeight: 700, lineHeight: 1.2, maxWidth: 136, overflowWrap: "anywhere" }}
      >
        {titulo}
      </Typography>
      <Box sx={{ width: 35, height: "2.5px", flexShrink: 0, bgcolor: color, my: "6px", borderRadius: "2px" }} />
      <Typography
        variant="caption"
        sx={{
          fontSize: 11,
          fontWeight: 600,
          color: "text.secondary",
          lineHeight: 1.25,
          maxWidth: 126,
          overflowWrap: "anywhere",
        }}
      >
        {detalle}
      </Typography>
    </Box>
  );
}
