"use client";

import React from "react";
import Link from "next/link";
import {
  Alert,
  Box,
  Container,
  IconButton,
  MenuItem,
  Paper,
  Skeleton,
  TextField,
  Typography,
} from "@mui/material";
import { ArrowBack } from "@mui/icons-material";
import { useAreaDeCharlas } from "../../application/hooks/useAreaDeCharlas";
import { TextoEditable } from "@/components/features/textos/presentation/components/TextoEditable";

interface MarcoCharlasProps {
  titulo: React.ReactNode;
  subtitulo?: React.ReactNode;
  volverA?: string;
  acciones?: (area: string) => React.ReactNode;
  children: (area: string) => React.ReactNode;
}

/** Cabecera común de las pantallas de charlas y el área con la que se trabaja. */
export function MarcoCharlas({
  titulo,
  subtitulo,
  volverA,
  acciones,
  children,
}: MarcoCharlasProps) {
  const { area, areas, elegir, error, cargando } = useAreaDeCharlas();

  const selector = (
    <TextField
      select
      size="small"
      label="Área"
      value={area}
      onChange={(e) => elegir(e.target.value)}
      sx={{ minWidth: 220, bgcolor: "background.paper", borderRadius: "10px" }}
    >
      {areas.map((a) => (
        <MenuItem key={a} value={a}>
          {a}
        </MenuItem>
      ))}
    </TextField>
  );

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 2, md: 3 } }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          flexWrap: "wrap",
          mb: 3,
        }}
      >
        {volverA && (
          <IconButton
            component={Link}
            href={volverA}
            aria-label="Volver"
            sx={{ width: 44, height: 44 }}
          >
            <ArrowBack />
          </IconButton>
        )}
        <Box sx={{ flex: 1, minWidth: 240 }}>
          <Typography variant="h4" component="h1">
            {titulo}
          </Typography>
          {subtitulo && (
            <Typography variant="body2" color="text.secondary">
              {subtitulo}
            </Typography>
          )}
        </Box>
        {area && selector}
        {area && acciones?.(area)}
      </Box>

      {error ? (
        <Alert severity="error">{error}</Alert>
      ) : cargando ? (
        <Skeleton variant="rounded" height={220} />
      ) : area ? (
        children(area)
      ) : (
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="h5" component="h2" gutterBottom>
            <TextoEditable clave="pagina.charlas-elegir-area.titulo" />
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            <TextoEditable clave="pagina.charlas-elegir-area.detalle" />
          </Typography>
          {selector}
        </Paper>
      )}
    </Container>
  );
}
