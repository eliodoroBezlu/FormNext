"use client";

import {
  Alert,
  Box,
  Link,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import NextLink from "next/link";
import dayjs from "dayjs";
import { BotonDescargar } from "@/components/ui/buttons/BotonDescargar";
import { EstadoChip } from "@/components/ui/feedback/EstadoChip";
import { COLOR_DE_ESTADO } from "@/lib/inventario/estadoEquipo";
import { ETIQUETA_DE_ESTADO, type FilaDeDetalle } from "../../domain/models/graficos";
import { SinDatos } from "./Bloque";

interface Props {
  filas: FilaDeDetalle[] | null;
  error: string | null;
  descargarInspeccion: (id: string) => Promise<void>;
}

/** Cada herramienta del área elegida; el código abre su historial. */
export function DetalleDelArea({ filas, error, descargarInspeccion }: Props) {
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!filas) return <Skeleton variant="rounded" height={160} />;
  if (filas.length === 0) return <SinDatos>Esta área no tiene herramientas con estos filtros.</SinDatos>;
  return (
    <TableContainer sx={{ maxHeight: 520 }}>
      <Table size="small" stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell>Herramienta</TableCell>
            <TableCell align="right">Inspecciones</TableCell>
            <TableCell>Última</TableCell>
            <TableCell>Estado</TableCell>
            <TableCell>Inspector</TableCell>
            <TableCell>PDF</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filas.map((f) => (
            <TableRow key={f.id} hover>
              <TableCell>
                <Link component={NextLink} href={`/dashboard/graphics/herramientas/${f.id}`} fontWeight={700}>
                  {f.codigo}
                </Link>
                {f.descripcion && (
                  <Typography variant="caption" component="div" color="text.secondary">
                    {f.descripcion}
                  </Typography>
                )}
              </TableCell>
              <TableCell align="right">{f.inspecciones}</TableCell>
              <TableCell>{f.ultima ? dayjs(f.ultima).format("DD/MM/YYYY") : "Nunca"}</TableCell>
              <TableCell>
                <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
                  <EstadoChip etiqueta={ETIQUETA_DE_ESTADO[f.estado]} color={COLOR_DE_ESTADO[f.estado]} />
                  {f.atrasada && <EstadoChip etiqueta="Atrasada" color="warning" />}
                </Box>
              </TableCell>
              <TableCell>{f.inspector ?? "—"}</TableCell>
              <TableCell>
                {f.ultimaInspeccionId ? (
                  <BotonDescargar
                    texto="PDF"
                    variant="text"
                    descargar={() => descargarInspeccion(f.ultimaInspeccionId as string)}
                  />
                ) : (
                  "—"
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
