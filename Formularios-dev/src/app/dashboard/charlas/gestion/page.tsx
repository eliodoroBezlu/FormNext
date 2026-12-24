import { Suspense } from "react";
import { GestionView } from "@/components/features/charlas/presentation/components/GestionView";

export default function CharlasGestionPage() {
  return (
    <Suspense>
      <GestionView />
    </Suspense>
  );
}
