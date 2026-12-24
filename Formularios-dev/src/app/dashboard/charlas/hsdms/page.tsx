import { Suspense } from "react";
import { ElegirHojaView } from "@/components/features/charlas/presentation/components/ElegirHojaView";

export default function CharlasHsdmsPage() {
  return (
    <Suspense>
      <ElegirHojaView />
    </Suspense>
  );
}
