"use client";

import { Box, Typography } from "@mui/material";
import { MatrizView } from "@/components/features/matriz-inspecciones/presentation/components/MatrizView";

export default function ConfigMatrizInspeccionesPage() {
  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Typography variant="h4" component="h1">
        Matriz de inspecciones
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3, maxWidth: "75ch" }}>
        Toque una celda para marcar lo que inspecciona cada área o dejarlo libre. Lo libre se puede inspeccionar igual.
        Toque el nombre de una columna o de un área para cambiarla o quitarla.
      </Typography>

      <MatrizView />
    </Box>
  );
}
