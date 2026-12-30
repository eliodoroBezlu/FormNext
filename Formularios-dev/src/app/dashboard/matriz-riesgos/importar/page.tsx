"use client";

import { Box, Button, Typography } from "@mui/material";
import { ArrowBack } from "@mui/icons-material";
import { useRouter } from "next/navigation";
import { ImportarMatrizView } from "@/components/features/matriz-riesgos/presentation/components/ImportarMatrizView";
import { TextoEditable } from "@/components/features/textos/presentation/components/TextoEditable";

export default function ImportarMatrizPage() {
  const router = useRouter();

  return (
    <Box p={3}>
      <Button
        startIcon={<ArrowBack />}
        onClick={() => router.push("/dashboard/matriz-riesgos")}
        sx={{ mb: 2 }}
      >
        Volver al listado
      </Button>

      <Typography variant="h5" fontWeight={600} gutterBottom>
        <TextoEditable clave="pagina.matriz-riesgos-importar.titulo" />
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        <TextoEditable clave="pagina.matriz-riesgos-importar.detalle" />
      </Typography>

      <ImportarMatrizView />
    </Box>
  );
}
