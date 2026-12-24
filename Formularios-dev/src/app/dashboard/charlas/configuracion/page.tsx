import { Suspense } from "react";
import { ConfiguracionView } from "@/components/features/charlas/presentation/components/ConfiguracionView";

export default function CharlasConfiguracionPage() {
  return (
    <Suspense>
      <ConfiguracionView />
    </Suspense>
  );
}
