import { Suspense } from "react";
import { ElegirCharlaPgrView } from "@/components/features/charlas/presentation/components/ElegirCharlaPgrView";

export default function CharlasPgrPage() {
  return (
    <Suspense>
      <ElegirCharlaPgrView />
    </Suspense>
  );
}
