"use client";

import { Box, Typography } from "@mui/material";
import { MatrizView } from "@/components/features/matriz-inspecciones/presentation/components/MatrizView";
import { TextoEditable } from "@/components/features/textos/presentation/components/TextoEditable";

export default function ConfigMatrizInspeccionesPage() {
  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Typography variant="h4" component="h1">
        <TextoEditable clave="pagina.matriz-inspecciones.titulo" />
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3, maxWidth: "75ch" }}>
        <TextoEditable clave="pagina.matriz-inspecciones.detalle" />
      </Typography>

      <MatrizView />
    </Box>
  );
}
