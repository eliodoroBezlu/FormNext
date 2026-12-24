"use client";

import { useState } from "react";
import { Box, Paper, Table, TableBody, TableCell, TableHead, TableRow, Typography, useTheme } from "@mui/material";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";
import { Button } from "@/components/ui/buttons/Button";
import { coloresDeGraficos } from "@/styles/coloresDeGraficos";
import { nombreDeMes, type PuntoDeTendencia } from "../../domain/models/graficos";
import { SinDatos } from "./Bloque";

const valorDe = (p: PuntoDeTendencia) => (p.porcentaje === null ? "Sin datos" : `${p.porcentaje} % al día`);

function Detalle({ active, payload }: Partial<TooltipContentProps<number, string>>) {
  const punto = payload?.[0]?.payload as PuntoDeTendencia | undefined;
  if (!active || !punto) return null;
  return (
    <Paper elevation={3} sx={{ px: 1.5, py: 1 }}>
      <Typography variant="body2" fontWeight={700}>
        {nombreDeMes(punto.mes, true)}
      </Typography>
      <Typography variant="body2">{valorDe(punto)}</Typography>
      {punto.esMesDeParada && (
        <Typography variant="caption" color="text.secondary">
          Mes de parada de planta
        </Typography>
      )}
    </Paper>
  );
}

/** Qué parte de las herramientas estuvo al día en cada uno de los últimos 12 meses. */
export function TendenciaAnual({ puntos }: { puntos: PuntoDeTendencia[] }) {
  const { palette } = useTheme();
  const { principal } = coloresDeGraficos(palette.mode);
  const [enTabla, setEnTabla] = useState(false);
  if (puntos.every((p) => p.porcentaje === null)) return <SinDatos>Todavía no hay meses con inspecciones.</SinDatos>;
  const ejes = { fill: palette.text.secondary, fontSize: 12 };

  return (
    <>
      {enTabla ? (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Mes</TableCell>
              <TableCell>Herramientas al día</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {puntos.map((p) => (
              <TableRow key={p.mes}>
                <TableCell>
                  {nombreDeMes(p.mes, true)}
                  {p.esMesDeParada && " (parada de planta)"}
                </TableCell>
                <TableCell>{p.porcentaje === null ? "Sin datos" : `${p.porcentaje} %`}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <Box sx={{ width: "100%", height: { xs: 260, lg: 400 } }}>
          <ResponsiveContainer>
            <LineChart data={puntos} margin={{ top: 20, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={palette.divider} />
              <XAxis dataKey="mes" tickFormatter={(m: string) => nombreDeMes(m)} tick={ejes} stroke={palette.divider} />
              <YAxis
                domain={[0, 100]}
                ticks={[0, 25, 50, 75, 100]}
                tickFormatter={(v: number) => `${v} %`}
                tick={ejes}
                width={52}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<Detalle />} cursor={{ stroke: palette.text.secondary }} />
              {puntos
                .filter((p) => p.esMesDeParada)
                .map((p) => (
                  <ReferenceLine
                    key={p.mes}
                    x={p.mes}
                    stroke={palette.text.secondary}
                    strokeDasharray="4 4"
                    label={{ value: "Parada", position: "top", fill: palette.text.secondary, fontSize: 12 }}
                  />
                ))}
              <Line
                dataKey="porcentaje"
                stroke={principal}
                strokeWidth={2}
                dot={{ r: 4, fill: principal, stroke: palette.background.paper, strokeWidth: 2 }}
                activeDot={{ r: 6 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </Box>
      )}
      <Button type="button" size="small" variant="text" onClick={() => setEnTabla((v) => !v)} sx={{ mt: 1 }}>
        {enTabla ? "Ver el gráfico" : "Ver en tabla"}
      </Button>
    </>
  );
}
