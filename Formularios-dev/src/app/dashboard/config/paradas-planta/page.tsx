"use client";

import { Box, Typography } from "@mui/material";
import { ParadasPlantaView } from "@/components/features/paradas-planta/presentation/components/ParadasPlantaView";

export default function ConfigParadasPlantaPage() {
  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Typography variant="h5" fontWeight={700}>
        Paradas de planta
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Los meses en que hay parada de planta.
      </Typography>

      <ParadasPlantaView />
    </Box>
  );
}
