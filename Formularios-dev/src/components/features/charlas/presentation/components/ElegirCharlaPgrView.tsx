"use client";

import React, { useState } from "react";
import { Alert, Box, Card, LinearProgress, Skeleton, Typography } from "@mui/material";
import { Button } from "@/components/ui/buttons/Button";
import { EstadoChip } from "@/components/ui/feedback/EstadoChip";
import { useMes } from "../../application/hooks/useVistasDeCharlas";
import { useMesDeLaDireccion } from "../../application/hooks/useMesDeLaDireccion";
import { diaYMes, hoyEnBolivia, mesYAnio, type CharlaDelPgr } from "../../domain/models/charla";
import { MarcoCharlas } from "./MarcoCharlas";
import { AvisoMesFuturo, TituloDelMes } from "./TituloDelMes";
import { EmpezarDialog } from "./EmpezarDialog";
import { TextoEditable } from "@/components/features/textos/presentation/components/TextoEditable";

export function ElegirCharlaPgrView() {
  return (
    <MarcoCharlas
      titulo={<TituloDelMes texto={<TextoEditable clave="pagina.charlas-pgr.titulo" />} />}
      subtitulo={<TextoEditable clave="pagina.charlas-pgr.detalle" />}
      volverA="/dashboard/charlas"
    >
      {(area) => <Contenido key={area} area={area} />}
    </MarcoCharlas>
  );
}

function Contenido({ area }: { area: string }) {
  const { mes, esElActual, esFuturo } = useMesDeLaDireccion();
  const { datos, error, cargando, recargar } = useMes(area, mes);
  const [elegida, setElegida] = useState<CharlaDelPgr | null>(null);

  if (cargando) return <Skeleton variant="rounded" height={320} />;
  if (!datos)
    return (
      <Alert severity="error" action={<Button onClick={recargar}>Reintentar</Button>}>
        {error}
      </Alert>
    );
  if (datos.pgr.length === 0)
    return (
      <Alert severity="info">
        {area} no tiene charlas del PGR configuradas en {mesYAnio(mes).toLowerCase()}. Las elige gestión en Configurar.
      </Alert>
    );

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {esFuturo && <AvisoMesFuturo mes={mes} />}
      <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)" } }}>
        {datos.pgr.map((c) => (
          <TarjetaCharla key={c.charlaId} charla={c} onDar={esFuturo ? undefined : () => setElegida(c)} />
        ))}
      </Box>
      {elegida && (
        <EmpezarDialog
          area={area}
          charla={{ tipo: "pgr", charlaId: elegida.charlaId, tema: elegida.titulo, ...mes, deOtroMes: !esElActual }}
          onCerrar={() => setElegida(null)}
        />
      )}
    </Box>
  );
}

/** Sin `onDar` solo se mira: el mes todavía no empieza. */
function TarjetaCharla({ charla, onDar }: { charla: CharlaDelPgr; onDar?: () => void }) {
  const { difusiones, total, alcanzados, segundaDesde } = charla;
  const completa = difusiones.length >= 2;
  const esperar = segundaDesde !== null && segundaDesde > hoyEnBolivia();
  return (
    <Card sx={{ p: 2.5, display: "flex", flexDirection: "column", gap: 1.5 }}>
      <Box sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
        <Typography variant="h5" component="h2" sx={{ flex: 1 }}>
          {charla.titulo}
        </Typography>
        {completa && <EstadoChip etiqueta="Completa" color="success" />}
      </Box>
      <Typography variant="body2" color="text.secondary">
        Grupo: {charla.grupo} ({total})
      </Typography>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <LinearProgress
          variant="determinate"
          color="success"
          value={total ? Math.min(100, (alcanzados / total) * 100) : 0}
          aria-label={`Llegó a ${alcanzados} de ${total} personas`}
          sx={{ flex: 1, height: 8, borderRadius: "8px" }}
        />
        <Typography variant="body2" fontWeight={700}>
          {alcanzados} de {total}
        </Typography>
      </Box>
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
        {[0, 1].map((i) => (
          <EstadoChip
            key={i}
            etiqueta={`${i + 1}ª difusión: ${difusiones[i] ? `hecha ${diaYMes(difusiones[i].dia)}` : "falta"}`}
            color={difusiones[i] ? "success" : "warning"}
          />
        ))}
      </Box>
      <Box sx={{ mt: "auto", pt: 1, display: "flex", alignItems: "center", gap: 2 }}>
        <Typography variant="body2" sx={{ flex: 1 }} color="text.secondary">
          {esperar && segundaDesde
            ? `La 2ª conviene desde el ${diaYMes(segundaDesde)}, cuando vuelvan los que descansan.`
            : completa
              ? "Se puede repetir para quienes faltaron."
              : ""}
        </Typography>
        {onDar && (
          <Button
            type="button"
            variant={completa || esperar ? "outlined" : "contained"}
            onClick={onDar}
            sx={{ minHeight: 44 }}
          >
            {completa ? "Repetir" : "Dar esta charla"}
          </Button>
        )}
      </Box>
    </Card>
  );
}
