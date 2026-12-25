"use client";

import { Box, Paper, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { Block } from "@mui/icons-material";
import NextLink from "next/link";
import MuiButton from "@mui/material/Button";
import { haceCuanto, type AvisoDeEquipo } from "../../domain/models/avisos";

/** «No debe usarse»: un equipo que una inspección dejó inoperativo. */
export function AvisoEquipoCard({ aviso, onIr }: { aviso: AvisoDeEquipo; onIr: () => void }) {
  const codigos = aviso.equipos.map((e) => e.codigo).join(", ");
  const varios = aviso.equipos.length > 1;
  const descripcion = [aviso.equipos[0]?.descripcion || aviso.plantilla, aviso.area].filter(Boolean).join(" · ");
  const n = aviso.fallas.length;
  const estado = aviso.enMantenimiento ? "en mantenimiento" : varios ? "inoperativos" : "inoperativo";

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2,
        mb: 1,
        borderRadius: 2,
        borderColor: "error.main",
        bgcolor: (theme) => alpha(theme.palette.error.main, 0.06),
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, color: "error.main" }}>
        <Block sx={{ fontSize: 16 }} />
        <Typography variant="caption" fontWeight={700}>
          {varios ? "Equipos" : "Equipo"} {estado} · {haceCuanto(aviso.fecha)}
        </Typography>
      </Box>
      <Typography variant="body2" fontWeight={700} sx={{ mt: 0.5 }}>
        {codigos} {varios ? "no deben usarse" : "no debe usarse"}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {descripcion}. Inspeccionada por {aviso.inspector}
        {n > 0 && `: no cumplió ${n === 1 ? "1 pregunta crítica" : `${n} preguntas críticas`}`}.
      </Typography>
      <Box component="ul" sx={{ m: 0, mt: 1, pl: 2.5 }}>
        {aviso.fallas.map((f) => (
          <Typography component="li" variant="body2" key={`${f.numero}-${f.pregunta}`}>
            {f.numero} · {f.pregunta}
            {f.observacion && `: ${f.observacion}`}
          </Typography>
        ))}
      </Box>
      {aviso.revisados > 1 && (
        <Typography variant="body2" sx={{ mt: 1 }}>
          SPCC: {aviso.equipos.length} de {aviso.revisados} elementos quedaron inoperativos.
        </Typography>
      )}
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 1.5 }}>
        <MuiButton
          component={NextLink}
          href={`/dashboard/form-herra-equipos/${encodeURIComponent(aviso.templateCode)}/${aviso.inspeccionId}?mode=view&step=5`}
          onClick={onIr}
          size="small"
          variant="contained"
        >
          Ver inspección
        </MuiButton>
        <MuiButton component={NextLink} href="/dashboard/equipos-fuera-de-uso" onClick={onIr} size="small" variant="outlined">
          Cambiar estado
        </MuiButton>
        <MuiButton component={NextLink} href="/dashboard/plan-accion" onClick={onIr} size="small">
          Ir a planes de acción
        </MuiButton>
      </Box>
    </Paper>
  );
}
