import { Container } from "@mui/material";
import { HistorialHerramientaView } from "@/components/features/graficos-herramientas/presentation/components/HistorialHerramientaView";

export default async function HistorialHerramientaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <HistorialHerramientaView id={id} />
    </Container>
  );
}
