import { Suspense } from "react";
import { TemaLibreView } from "@/components/features/charlas/presentation/components/TemaLibreView";

export default function CharlasLibrePage() {
  return (
    <Suspense>
      <TemaLibreView tipo="libre" />
    </Suspense>
  );
}
