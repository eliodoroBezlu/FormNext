import { Suspense } from "react";
import { MesView } from "@/components/features/charlas/presentation/components/MesView";

export default function CharlasMesPage() {
  return (
    <Suspense>
      <MesView />
    </Suspense>
  );
}
