import { Suspense } from "react";
import { InicioCharlasView } from "@/components/features/charlas/presentation/components/InicioCharlasView";

export default function CharlasPage() {
  return (
    <Suspense>
      <InicioCharlasView />
    </Suspense>
  );
}
