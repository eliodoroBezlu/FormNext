import { Suspense } from "react";
import { Container } from "@mui/material";
import { GraficosHerramientasView } from "@/components/features/graficos-herramientas/presentation/components/GraficosHerramientasView";

export default function GraficosHerramientasPage() {
  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Suspense>
        <GraficosHerramientasView />
      </Suspense>
    </Container>
  );
}
