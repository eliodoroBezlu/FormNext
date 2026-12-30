"use client";

import React, { useState } from "react";
import { Alert, Box, Card, CardActionArea, Skeleton, Typography } from "@mui/material";
import { Button } from "@/components/ui/buttons/Button";
import { EstadoChip } from "@/components/ui/feedback/EstadoChip";
import { useCatalogo, useMes } from "../../application/hooks/useVistasDeCharlas";
import { useMesDeLaDireccion } from "../../application/hooks/useMesDeLaDireccion";
import { cuandoSeDio } from "../../domain/models/charla";
import { MarcoCharlas } from "./MarcoCharlas";
import { AvisoMesFuturo, TituloDelMes } from "./TituloDelMes";
import { Contador } from "./Contador";
import { EmpezarDialog } from "./EmpezarDialog";
import { ProgramadasDelMes } from "./ProgramadasDelMes";
import { TextoEditable } from "@/components/features/textos/presentation/components/TextoEditable";

export function ElegirHojaView() {
  return (
    <MarcoCharlas titulo={<TituloDelMes texto={<TextoEditable clave="pagina.charlas-hsdms.titulo" />} />} volverA="/dashboard/charlas">
      {(area) => <Contenido key={area} area={area} />}
    </MarcoCharlas>
  );
}

function Contenido({ area }: { area: string }) {
  const { mes, esElActual, esFuturo } = useMesDeLaDireccion();
  const vista = useMes(area, mes);
  const hojas = useCatalogo("hsdms");
  const [elegida, setElegida] = useState<{ charlaId: string; tema: string } | null>(null);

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

  const programadas = vista.datos.programadas.filter((p) => p.tipo === "hsdms");
  const cargadas = new Set(hojas.datos.map((h) => h._id));
  const demas = hojas.datos.filter((h) => !programadas.some((p) => p.charlaId === h._id));
  const diasDe = (titulo: string) =>
    vista.datos?.otras
      .filter((o) => o.tipo === "hsdms" && o.tema === titulo)
      .map((o) => o.dia)
      .sort() ?? [];
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {esFuturo && <AvisoMesFuturo mes={mes} />}
      <Contador
        estados={vista.datos.avance.hsdms}
        mes={mes.mes}
        nota="Cuenta la charla dada, sin importar cuántas personas firmen. La misma se puede repetir."
      />
      {programadas.length > 0 && (
        <ProgramadasDelMes
          mes={mes.mes}
          programadas={programadas}
          impedimento={(p) =>
            p.charlaId && cargadas.has(p.charlaId) ? undefined : "Su hoja ya no está cargada. Avise a gestión."
          }
          onDar={esFuturo ? undefined : (p) => p.charlaId && setElegida({ charlaId: p.charlaId, tema: p.tema })}
        />
      )}
      <Typography variant="h5" component="h2">
        {esFuturo
          ? <TextoEditable clave="pagina.charlas-hojas.titulo" />
          : programadas.length > 0
            ? <TextoEditable clave="pagina.charlas-hojas-otra.titulo" />
            : <TextoEditable clave="pagina.charlas-hojas-cual.titulo" />}
      </Typography>
      {programadas.length > 0 && hojas.datos.length > 0 && demas.length === 0 ? (
        <Typography color="text.secondary">Todas las hojas cargadas están programadas.</Typography>
      ) : hojas.datos.length === 0 ? (
        <Alert severity="info">Todavía no hay hojas de seguridad cargadas. Las carga gestión en Configurar.</Alert>
      ) : (
        <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)" } }}>
          {demas.map((h) => {
            const dias = diasDe(h.titulo);
            return (
              <Card key={h._id}>
                <CardActionArea
                  disabled={esFuturo}
                  onClick={() => setElegida({ charlaId: h._id, tema: h.titulo })}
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
                  {dias.length > 0 && <EstadoChip etiqueta={cuandoSeDio(dias)} color="success" />}
                </CardActionArea>
              </Card>
            );
          })}
        </Box>
      )}
      {elegida && (
        <EmpezarDialog
          area={area}
          charla={{ tipo: "hsdms", ...elegida, ...mes, deOtroMes: !esElActual }}
          onCerrar={() => setElegida(null)}
        />
      )}
    </Box>
  );
}
