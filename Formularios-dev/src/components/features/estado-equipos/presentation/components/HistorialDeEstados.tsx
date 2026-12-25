"use client";

import {
  Alert,
  Box,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { ArrowForward } from "@mui/icons-material";
import dayjs from "dayjs";
import { EstadoChip } from "@/components/ui/feedback/EstadoChip";
import { claseDeEstado, COLOR_DE_ESTADO } from "@/lib/inventario/estadoEquipo";
import { useHistorialDeEstados } from "../../application/hooks/useEstadoEquipos";

const chip = (estado: string) => <EstadoChip etiqueta={estado} color={COLOR_DE_ESTADO[claseDeEstado(estado)]} />;

/** Cada vez que el equipo cambió de estado: de qué a qué, quién y por qué. */
export function HistorialDeEstados({ equipoId }: { equipoId: string }) {
  const { datos, error, cargando } = useHistorialDeEstados(equipoId);
  if (error) return <Alert severity="error">{error}</Alert>;
  if (cargando || !datos) return <Skeleton variant="rounded" height={90} />;
  if (datos.length === 0)
    return (
      <Typography variant="body2" color="text.secondary">
        Todavía no hay cambios de estado anotados.
      </Typography>
    );
  return (
    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Fecha</TableCell>
            <TableCell>Cambio</TableCell>
            <TableCell>Por qué</TableCell>
            <TableCell>Quién</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {datos.map((c) => (
            <TableRow key={c._id}>
              <TableCell sx={{ whiteSpace: "nowrap" }}>{dayjs(c.fecha).format("DD/MM/YYYY HH:mm")}</TableCell>
              <TableCell>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, flexWrap: "wrap" }}>
                  {chip(c.antes)}
                  <ArrowForward sx={{ fontSize: 16 }} color="action" aria-label="pasó a" />
                  {chip(c.despues)}
                </Box>
              </TableCell>
              <TableCell>{[c.motivo, c.detalle].filter(Boolean).join(": ")}</TableCell>
              <TableCell>{c.usuario}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
