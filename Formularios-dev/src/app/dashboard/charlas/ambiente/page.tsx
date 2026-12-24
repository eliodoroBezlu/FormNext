import { Suspense } from "react";
import { TemaLibreView } from "@/components/features/charlas/presentation/components/TemaLibreView";

export default function CharlasAmbientePage() {
  return (
    <Suspense>
      <TemaLibreView tipo="ambiente" />
    </Suspense>
  );
}
