"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Box, Card, CardActionArea, Typography } from "@mui/material";

interface Props {
  titulo: ReactNode;
  texto: ReactNode;
  cifra: string;
  detalle: string;
  /** La del PGR va en el color de la marca. */
  principal?: boolean;
  /** Sin dirección es solo una muestra (Configuración › Textos). */
  href?: string;
}

/** Un tipo de charla en el inicio, con cuántas van en el mes. */
export function TarjetaDeTipo({ titulo, texto, cifra, detalle, principal, href }: Props) {
  const claro = principal ? "inherit" : "text.secondary";
  const contenido = (
    <>
      <Typography variant="h5" component="h3" fontWeight={800}>
        {titulo}
      </Typography>
      <Typography variant="body2" sx={{ mt: 0.5, color: claro }}>
        {texto}
      </Typography>
      <Box sx={{ mt: "auto", pt: 2 }}>
        <Typography variant="h3" component="p" fontWeight={800}>
          {cifra}
        </Typography>
        <Typography variant="body2" sx={{ color: claro }}>
          {detalle}
        </Typography>
      </Box>
    </>
  );
  const caja = { p: 2.5, height: "100%", minHeight: 200, display: "flex", flexDirection: "column", alignItems: "stretch" };
  return (
    <Card sx={principal ? { bgcolor: "primary.main", color: "primary.contrastText" } : undefined}>
      {href ? (
        <CardActionArea component={Link} href={href} sx={caja}>
          {contenido}
        </CardActionArea>
      ) : (
        <Box sx={caja}>{contenido}</Box>
      )}
    </Card>
  );
}
