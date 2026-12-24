import { Suspense } from "react";
import { MaterialView } from "@/components/features/charlas/presentation/components/MaterialView";

export default function CharlasMaterialPage() {
  return (
    <Suspense>
      <MaterialView />
    </Suspense>
  );
}
