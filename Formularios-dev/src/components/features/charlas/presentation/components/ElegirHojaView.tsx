"use client";

import React, { useState } from "react";
import { Alert, Box, Card, CardActionArea, Skeleton, Typography } from "@mui/material";
import { Button } from "@/components/ui/buttons/Button";
import { EstadoChip } from "@/components/ui/feedback/EstadoChip";
import { useCatalogo, useMes } from "../../application/hooks/useVistasDeCharlas";
import { useMesDeLaDireccion } from "../../application/hooks/useMesDeLaDireccion";
import { diaYMes, mesYAnio, type Charla } from "../../domain/models/charla";
import { MarcoCharlas } from "./MarcoCharlas";
import { Contador } from "./Contador";
import { EmpezarDialog } from "./EmpezarDialog";

export function ElegirHojaView() {
  const { mes } = useMesDeLaDireccion();
  return (
    <MarcoCharlas titulo={`HSDMS · ${mesYAnio(mes)}`} volverA="/dashboard/charlas">
      {(area) => <Contenido key={area} area={area} />}
    </MarcoCharlas>
  );
}

function Contenido({ area }: { area: string }) {
  const { mes, esElActual } = useMesDeLaDireccion();
  const vista = useMes(area, mes);
  const hojas = useCatalogo("hsdms");
  const [elegida, setElegida] = useState<Charla | null>(null);

  const error = vista.error ?? hojas.error;
  if (error)
    return (
      <Alert
        severity="error"
        action={
          <Button
            onClick={() => {
              vista.recargar();
              hojas.recargar();
            }}
          >
            Reintentar
          </Button>
        }
      >
        {error}
      </Alert>
    );
  if (!vista.datos || !hojas.datos) return <Skeleton variant="rounded" height={360} />;

  const dadas = new Map(vista.datos.otras.filter((o) => o.tipo === "hsdms").map((o) => [o.tema, o.dia]));
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <Contador
        estados={vista.datos.avance.hsdms}
        mes={mes.mes}
        nota="Cuenta la charla dada, sin importar cuántas personas firmen."
      />
      <Typography variant="h5" component="h2">
        ¿De qué sustancia va a hablar?
      </Typography>
      {hojas.datos.length === 0 ? (
        <Alert severity="info">Todavía no hay hojas de seguridad cargadas. Las carga gestión en Configurar.</Alert>
      ) : (
        <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)" } }}>
          {hojas.datos.map((h) => {
            const dia = dadas.get(h.titulo);
            return (
              <Card key={h._id}>
                <CardActionArea
                  onClick={() => setElegida(h)}
                  sx={{ p: 2.5, minHeight: 88, display: "flex", justifyContent: "flex-start", gap: 2 }}
                >
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h6" component="h3">
                      {h.titulo}
                    </Typography>
                    {h.detalle && (
                      <Typography variant="body2" color="text.secondary">
                        {h.detalle}
                      </Typography>
                    )}
                  </Box>
                  {dia && <EstadoChip etiqueta={`Dada el ${diaYMes(dia)}`} color="success" />}
                </CardActionArea>
              </Card>
            );
          })}
        </Box>
      )}
      {elegida && (
        <EmpezarDialog
          area={area}
          charla={{ tipo: "hsdms", charlaId: elegida._id, tema: elegida.titulo, ...mes, deOtroMes: !esElActual }}
          onCerrar={() => setElegida(null)}
        />
      )}
    </Box>
  );
}
