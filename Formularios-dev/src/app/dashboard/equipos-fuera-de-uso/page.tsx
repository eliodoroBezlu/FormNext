import { Container } from "@mui/material";
import { FueraDeUsoView } from "@/components/features/estado-equipos/presentation/components/FueraDeUsoView";

export default function EquiposFueraDeUsoPage() {
  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <FueraDeUsoView />
    </Container>
  );
}
