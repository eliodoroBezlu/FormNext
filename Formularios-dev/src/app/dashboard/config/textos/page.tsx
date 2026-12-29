"use client";

import { Box, Typography } from "@mui/material";
import { TextosView } from "@/components/features/textos/presentation/components/TextosView";

export default function ConfigTextosPage() {
  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Typography variant="h4" component="h1">
        Textos
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 2, maxWidth: "75ch" }}>
        Cambie lo que dice cada uno y vea al lado cómo queda. Si lo deja vacío, vuelve el original. No cambia a dónde
        lleva ni quién lo ve.
      </Typography>

      <TextosView />
    </Box>
  );
}
