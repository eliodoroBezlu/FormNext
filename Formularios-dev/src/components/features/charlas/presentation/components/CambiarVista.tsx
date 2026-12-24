"use client";

import React from "react";
import Link from "next/link";
import { ToggleButton, ToggleButtonGroup } from "@mui/material";
import type { Mes } from "../../domain/models/charla";

/** Pasa de ver un mes a ver la gestión completa, y al revés. */
export function CambiarVista({ activa, mes }: { activa: "mes" | "gestion"; mes: Mes }) {
  const estilo = { textTransform: "none", px: 2 } as const;
  return (
    <ToggleButtonGroup exclusive value={activa} size="small" color="primary" aria-label="Qué ver">
      <ToggleButton
        value="mes"
        component={Link}
        href={`/dashboard/charlas/mes?anio=${mes.anio}&mes=${mes.mes}`}
        sx={estilo}
      >
        Por mes
      </ToggleButton>
      <ToggleButton value="gestion" component={Link} href={`/dashboard/charlas/gestion?anio=${mes.anio}`} sx={estilo}>
        Gestión completa
      </ToggleButton>
    </ToggleButtonGroup>
  );
}
