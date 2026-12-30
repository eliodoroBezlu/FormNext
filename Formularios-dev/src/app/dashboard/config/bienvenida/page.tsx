"use client";

import { Box, Typography } from "@mui/material";
import { ConfigBienvenidaForm } from "@/components/features/bienvenida/presentation/components/ConfigBienvenidaForm";
import { TextoEditable } from "@/components/features/textos/presentation/components/TextoEditable";

export default function ConfigBienvenidaPage() {
  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Typography variant="h5" fontWeight={700}>
        <TextoEditable clave="pagina.bienvenida.titulo" />
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        <TextoEditable clave="pagina.bienvenida.detalle" />
      </Typography>

      <ConfigBienvenidaForm />
    </Box>
  );
}
