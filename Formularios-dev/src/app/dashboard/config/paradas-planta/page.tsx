"use client";

import { Box, Typography } from "@mui/material";
import { ParadasPlantaView } from "@/components/features/paradas-planta/presentation/components/ParadasPlantaView";
import { TextoEditable } from "@/components/features/textos/presentation/components/TextoEditable";

export default function ConfigParadasPlantaPage() {
  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Typography variant="h5" fontWeight={700}>
        <TextoEditable clave="pagina.paradas-planta.titulo" />
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        <TextoEditable clave="pagina.paradas-planta.detalle" />
      </Typography>

      <ParadasPlantaView />
    </Box>
  );
}
