"use client";

import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Alert, Box, IconButton } from "@mui/material";
import { ChevronLeft, ChevronRight } from "@mui/icons-material";
import { Button } from "@/components/ui/buttons/Button";
import { useMesDeLaDireccion } from "../../application/hooks/useMesDeLaDireccion";
import { mesYAnio, moverMes, type Mes } from "../../domain/models/charla";

/** El mes que se ve, con flechas para ir al anterior y al siguiente. */
export function TituloDelMes({ texto }: { texto?: ReactNode }) {
  const router = useRouter();
  const ruta = usePathname();
  const { mes, esElActual } = useMesDeLaDireccion();
  // Sin sumar pasos: «atrás» en el navegador vuelve a la pantalla de antes.
  const ir = (m: Mes) => router.replace(`${ruta}?anio=${m.anio}&mes=${m.mes}`);
  return (
    <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, flexWrap: "wrap" }}>
      {texto && <span>{texto} ·</span>}
      <Box component="span" sx={{ display: "inline-flex", alignItems: "center" }}>
        <IconButton onClick={() => ir(moverMes(mes, -1))} aria-label="Mes anterior" sx={{ width: 44, height: 44 }}>
          <ChevronLeft />
        </IconButton>
        <span aria-live="polite">{mesYAnio(mes)}</span>
        <IconButton onClick={() => ir(moverMes(mes, 1))} aria-label="Mes siguiente" sx={{ width: 44, height: 44 }}>
          <ChevronRight />
        </IconButton>
      </Box>
      {!esElActual && (
        <Button type="button" size="small" onClick={() => router.replace(ruta)}>
          Volver a este mes
        </Button>
      )}
    </Box>
  );
}

/** En un mes que todavía no empieza se mira lo configurado, pero no se dan charlas. */
export function AvisoMesFuturo({ mes }: { mes: Mes }) {
  return (
    <Alert severity="info">
      {mesYAnio(mes)} todavía no empieza. Aquí ve lo que está configurado; las charlas se dan cuando llegue el mes.
    </Alert>
  );
}
