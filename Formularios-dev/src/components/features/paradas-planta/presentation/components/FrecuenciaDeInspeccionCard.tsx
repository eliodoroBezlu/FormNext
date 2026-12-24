"use client";

import { Alert, Box, FormControlLabel, LinearProgress, Paper, Skeleton, Switch, Typography } from "@mui/material";
import { useFrecuenciaDeInspeccion } from "../../application/hooks/useFrecuenciaDeInspeccion";

/** El interruptor de la pregunta de frecuencia y cuántas herramientas ya la tienen. */
export function FrecuenciaDeInspeccionCard() {
  const { resumen, error, guardando, cambiar } = useFrecuenciaDeInspeccion();
  const definidas = resumen ? resumen.total - resumen.sinDefinir : 0;

  return (
    <Paper variant="outlined" sx={{ p: 2.5, mt: 3, borderRadius: 2 }}>
      <Typography variant="subtitle1" fontWeight={700}>
        Frecuencia de inspección de cada herramienta
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
        Al elegir una herramienta que aún no la tiene, se le pregunta al inspector una sola vez si es de uso cotidiano o
        solo de parada de planta. Las de parada solo se piden en los meses anotados arriba.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 1.5 }}>
          {error}
        </Alert>
      )}

      {resumen ? (
        <>
          <FormControlLabel
            control={
              <Switch
                checked={resumen.preguntarFrecuencia}
                disabled={guardando}
                onChange={(e) => void cambiar(e.target.checked)}
              />
            }
            label="Preguntar la frecuencia de inspección"
          />
          <Typography variant="body2" sx={{ mt: 1.5, mb: 0.75 }}>
            Herramientas con frecuencia definida: <strong>{definidas}</strong> de {resumen.total}
          </Typography>
          <LinearProgress
            variant="determinate"
            value={resumen.total ? (definidas / resumen.total) * 100 : 0}
            aria-label="Herramientas con frecuencia definida"
            sx={{ height: 8, borderRadius: 4, mb: 1.5 }}
          />
          <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
            {(
              [
                ["Uso cotidiano", resumen.cotidiano],
                ["Solo en parada", resumen.paradaDePlanta],
                ["Sin definir", resumen.sinDefinir],
              ] as const
            ).map(([etiqueta, cantidad]) => (
              <Typography key={etiqueta} variant="body2" color="text.secondary">
                {etiqueta}: <strong>{cantidad}</strong>
              </Typography>
            ))}
          </Box>
        </>
      ) : (
        !error && <Skeleton variant="rounded" height={96} />
      )}
    </Paper>
  );
}
