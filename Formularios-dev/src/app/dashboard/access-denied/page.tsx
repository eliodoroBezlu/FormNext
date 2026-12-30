"use client";

import Link from "next/link";
import { Box, Button, Typography } from "@mui/material";

export default function AccesoDenegadoPage() {
  return (
    <Box sx={{ textAlign: "center", py: 8 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        No tiene permiso para ver esta página
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Si la necesita para su trabajo, pídalo al administrador.
      </Typography>
      <Button component={Link} href="/dashboard" variant="contained">
        Volver al inicio
      </Button>
    </Box>
  );
}
