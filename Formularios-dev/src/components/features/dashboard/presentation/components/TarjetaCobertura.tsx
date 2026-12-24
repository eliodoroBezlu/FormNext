"use client";

import React, { useState } from "react";
import { Box, Button, CircularProgress, Paper, Typography } from "@mui/material";
import { PlayArrow, ReportProblemOutlined } from "@mui/icons-material";
import { EstadoChip } from "@/components/ui/feedback/EstadoChip";
import {
  diasDesde,
  esAtrasoGrave,
  porcentajeCubierto,
  textoAtraso,
  type CoberturaDelMes,
} from "../../domain/models/cobertura";

/** Cuántos pendientes se ven antes de «Ver los N». */
const PENDIENTES_A_LA_VISTA = 5;

const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

interface TarjetaCoberturaProps {
  cobertura: CoberturaDelMes;
  /** Abre la plantilla con el equipo ya elegido. */
  onInspeccionar: (codigo: string) => void;
}

function Cifra({ color, valor, etiqueta }: { color: string; valor: number; etiqueta: string }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      <Box sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: color, flexShrink: 0 }} />
      <Typography variant="body2" sx={{ flex: 1 }}>
        {etiqueta}
      </Typography>
      <Typography variant="body2" fontWeight={700}>
        {valor}
      </Typography>
    </Box>
  );
}

/**
 * Qué equipos del inventario faltan inspeccionar en el mes, al lado de la
 * carpeta de la plantilla (Carpeta virtual, vista «Por área»).
 */
export function TarjetaCobertura({ cobertura: c, onInspeccionar }: TarjetaCoberturaProps) {
  const [verTodos, setVerTodos] = useState(false);
  const porcentaje = porcentajeCubierto(c);
  const pendientes = verTodos ? c.pendientes : c.pendientes.slice(0, PENDIENTES_A_LA_VISTA);
  const completo = c.pendientes.length === 0;

  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, display: "flex", flexDirection: "column", gap: 2 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
        <Typography variant="subtitle2" fontWeight={700} sx={{ flex: 1 }}>
          Inspecciones del mes de {MESES[c.mes - 1]}
        </Typography>
        {c.esMesDeParada && <EstadoChip etiqueta="Mes de parada" color="warning" />}
        <EstadoChip etiqueta="Mensual" color="default" />
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Box sx={{ position: "relative", display: "inline-flex", flexShrink: 0 }}>
          <CircularProgress variant="determinate" value={100} size={84} thickness={5} sx={{ color: "action.selected" }} />
          <CircularProgress
            variant="determinate"
            value={porcentaje}
            size={84}
            thickness={5}
            color={completo ? "success" : "warning"}
            sx={{ position: "absolute", left: 0 }}
            aria-label={`${porcentaje} % inspeccionado`}
          />
          <Box sx={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center" }}>
            <Box>
              <Typography variant="subtitle1" fontWeight={800} lineHeight={1}>
                {porcentaje}%
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {c.inspeccionados} de {c.esperados}
              </Typography>
            </Box>
          </Box>
        </Box>
        <Box sx={{ flex: 1, display: "flex", flexDirection: "column", gap: 0.75 }}>
          <Cifra color="success.main" valor={c.inspeccionados} etiqueta="Inspeccionadas" />
          <Cifra color="warning.main" valor={c.pendientes.length} etiqueta="Atrasadas" />
        </Box>
      </Box>

      {completo ? (
        <Typography variant="body2" color="success.main" fontWeight={600}>
          {c.esperados === 0 ? "No hay herramientas que inspeccionar este mes." : "Todas las herramientas están inspeccionadas."}
        </Typography>
      ) : (
        <Box>
          <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: "uppercase" }}>
            Herramientas atrasadas en inspección
          </Typography>
          {pendientes.map((p) => {
            const dias = diasDesde(p.ultimaInspeccion);
            return (
              <Box
                key={p.id}
                sx={{ display: "flex", alignItems: "center", gap: 1, py: 1, borderBottom: "1px solid", borderColor: "divider" }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" fontWeight={600} sx={{ fontFamily: "monospace" }} noWrap>
                    {p.codigo}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" noWrap component="div">
                    {p.ubicacion || p.descripcion || "—"} ·{" "}
                    <Box component="span" sx={{ color: esAtrasoGrave(dias) ? "error.main" : "warning.main", fontWeight: 600 }}>
                      {dias === null ? "nunca inspeccionada" : textoAtraso(dias)}
                    </Box>
                  </Typography>
                </Box>
                <Button
                  type="button"
                  size="small"
                  variant="outlined"
                  startIcon={<PlayArrow />}
                  onClick={() => onInspeccionar(p.codigo)}
                >
                  Inspeccionar
                </Button>
              </Box>
            );
          })}
          {c.pendientes.length > PENDIENTES_A_LA_VISTA && (
            <Button type="button" size="small" onClick={() => setVerTodos((v) => !v)} sx={{ mt: 1 }}>
              {verTodos ? "Ver menos" : `Ver las ${c.pendientes.length} atrasadas`}
            </Button>
          )}
        </Box>
      )}

      {c.sinEquipoReconocido.length > 0 && (
        <Box sx={{ p: 1.5, borderRadius: 1.5, border: "1px solid", borderColor: "warning.main" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 0.5 }}>
            <ReportProblemOutlined fontSize="small" color="warning" />
            <Typography variant="body2" fontWeight={700}>
              {c.sinEquipoReconocido.length === 1
                ? "1 inspección sin equipo reconocido"
                : `${c.sinEquipoReconocido.length} inspecciones sin equipo reconocido`}
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 0.75 }}>
            Se omitió elegir el equipo y su código no está en el inventario: no cuentan en este mes.
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
            {c.sinEquipoReconocido.slice(0, 8).map((i) => (
              <EstadoChip
                key={i.id}
                etiqueta={i.codigos.join(" · ") || "sin código"}
                color="warning"
                title={`${new Date(i.fecha).toLocaleDateString("es-BO")}${i.inspector ? ` · ${i.inspector}` : ""}`}
              />
            ))}
            {c.sinEquipoReconocido.length > 8 && (
              <Typography variant="caption" color="text.secondary" sx={{ alignSelf: "center" }}>
                y {c.sinEquipoReconocido.length - 8} más
              </Typography>
            )}
          </Box>
        </Box>
      )}
    </Paper>
  );
}
