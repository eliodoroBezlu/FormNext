"use client";

import { useState } from "react";
import { Alert, Box, ButtonBase, Paper, Stack, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { EventAvailable, EventRepeat } from "@mui/icons-material";
import { Button } from "@/components/ui/buttons/Button";
import type { FrecuenciaDeEquipo } from "@/lib/inventario/estadoEquipo";
import { useGuardarFrecuencias } from "../../../application/hooks/useFrecuenciaPendiente";

interface Herramienta {
  _id: string;
  codigo: string;
  descripcion?: string;
  marca?: string;
}

interface PreguntaFrecuenciaProps {
  templateCode: string;
  templateName: string;
  equipos: Herramienta[];
  area: string;
  /** «mensual»…; con él se nombra la opción de uso cotidiano. */
  frecuenciaDelFormulario: string | null;
  onVolver: () => void;
  onListo: (respuestas: Record<string, FrecuenciaDeEquipo>) => void;
}

const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Se pregunta una sola vez por herramienta, al inspeccionarla la primera vez. */
export function PreguntaFrecuencia({
  templateCode,
  templateName,
  equipos,
  area,
  frecuenciaDelFormulario,
  onVolver,
  onListo,
}: PreguntaFrecuenciaProps) {
  const [respuestas, setRespuestas] = useState<Record<string, FrecuenciaDeEquipo>>({});
  const [error, setError] = useState<string | null>(null);
  const { guardando, guardar } = useGuardarFrecuencias();
  const varias = equipos.length > 1;
  const completas = equipos.every((e) => respuestas[e._id]);

  const opciones = [
    {
      valor: "cotidiano" as const,
      titulo: frecuenciaDelFormulario ? mayuscula(frecuenciaDelFormulario) : "De uso cotidiano",
      detalle: frecuenciaDelFormulario
        ? `Uso cotidiano: su inspección es ${frecuenciaDelFormulario}`
        : "Se inspecciona durante todo el año",
      Icono: EventRepeat,
    },
    {
      valor: "parada-de-planta" as const,
      titulo: "Solo en parada de planta",
      detalle: "Se inspecciona en los meses de parada",
      Icono: EventAvailable,
    },
  ];

  const continuar = async () => {
    const fallo = await guardar(respuestas);
    if (fallo) setError(fallo);
    else onListo(respuestas);
  };

  return (
    <Paper variant="outlined" sx={{ maxWidth: 640, width: "100%", mx: "auto", p: { xs: 2, sm: 3 }, borderRadius: 2 }}>
      <Typography variant="body2" color="text.secondary">
        {templateCode} — {templateName}
      </Typography>
      <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
        Frecuencia de inspección
      </Typography>

      <Stack spacing={3}>
        {equipos.map((e) => (
          <Box key={e._id}>
            <Typography variant="caption" color="text.secondary">
              Herramienta elegida
            </Typography>
            <Typography fontWeight={700}>{e.codigo}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              {[[e.descripcion, e.marca].filter(Boolean).join(" "), area].filter(Boolean).join(" · ")}
            </Typography>
            <Typography sx={{ mb: 1.5 }} id={`frecuencia-${e._id}`}>
              Esta herramienta todavía no tiene definida su frecuencia. ¿Cada cuánto se inspecciona?
            </Typography>
            <Box
              role="radiogroup"
              aria-labelledby={`frecuencia-${e._id}`}
              sx={{ display: "grid", gap: 1.5, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}
            >
              {opciones.map(({ valor, titulo, detalle, Icono }) => {
                const elegida = respuestas[e._id] === valor;
                return (
                  <ButtonBase
                    key={valor}
                    type="button"
                    role="radio"
                    aria-checked={elegida}
                    onClick={() => setRespuestas((r) => ({ ...r, [e._id]: valor }))}
                    sx={(theme) => ({
                      p: 2,
                      gap: 1.5,
                      minHeight: 72,
                      justifyContent: "flex-start",
                      alignItems: "flex-start",
                      textAlign: "left",
                      borderRadius: 2,
                      border: "2px solid",
                      borderColor: elegida ? "primary.main" : "divider",
                      bgcolor: elegida ? alpha(theme.palette.primary.main, 0.08) : "transparent",
                      "&:focus-visible": { outline: `2px solid ${theme.palette.primary.main}`, outlineOffset: 2 },
                    })}
                  >
                    <Icono color={elegida ? "primary" : "action"} />
                    <Box>
                      <Typography fontWeight={700}>{titulo}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {detalle}
                      </Typography>
                    </Box>
                  </ButtonBase>
                );
              })}
            </Box>
          </Box>
        ))}
      </Stack>

      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        Se pregunta una sola vez por herramienta. La inspección de hoy se completa igual.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error} Puede intentarlo de nuevo o seguir con la inspección: se le preguntará la próxima vez.
        </Alert>
      )}

      <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1.5, flexWrap: "wrap", mt: 3 }}>
        <Button type="button" variant="outlined" onClick={onVolver} disabled={guardando}>
          Volver
        </Button>
        <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
          {error && (
            <Button type="button" variant="text" onClick={() => onListo({})} disabled={guardando}>
              Seguir sin guardarla
            </Button>
          )}
          <Button type="button" variant="contained" onClick={continuar} loading={guardando} disabled={!completas}>
            {varias && !completas ? "Responda por cada herramienta" : "Continuar"}
          </Button>
        </Box>
      </Box>
    </Paper>
  );
}
