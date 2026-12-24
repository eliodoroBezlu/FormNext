"use client";

import {
  Alert,
  Box,
  Link,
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
import { ArrowBack } from "@mui/icons-material";
import { useRouter } from "next/navigation";
import NextLink from "next/link";
import dayjs from "dayjs";
import { Button } from "@/components/ui/buttons/Button";
import { BotonDescargar } from "@/components/ui/buttons/BotonDescargar";
import { EstadoChip } from "@/components/ui/feedback/EstadoChip";
import { COLOR_DE_ESTADO } from "@/lib/inventario/estadoEquipo";
import { useHistorialDeHerramienta } from "../../application/hooks/useHistorialDeHerramienta";
import { ETIQUETA_DE_ESTADO } from "../../domain/models/graficos";
import { Dato, SinDatos } from "./Bloque";

const dia = (fecha: string) => dayjs(fecha).format("DD/MM/YYYY");

/** Todas las inspecciones de una herramienta, de la más nueva a la más vieja. */
export function HistorialHerramientaView({ id }: { id: string }) {
  const router = useRouter();
  const { datos, error, cargando, descargarExcel, descargarInspeccion } = useHistorialDeHerramienta(id);
  const volver = (
    <Button
      type="button"
      variant="text"
      startIcon={<ArrowBack />}
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/dashboard/graphics/herramientas"))}
      sx={{ mb: 1 }}
    >
      Volver a los gráficos
    </Button>
  );

  if (error) {
    return (
      <Box>
        {volver}
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }
  if (cargando || !datos) return <Skeleton variant="rounded" height={420} />;

  const h = datos.herramienta;

  return (
    <Box>
      {volver}
      <Box
        sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 2, flexWrap: "wrap", mb: 3 }}
      >
        <Box>
          <Typography variant="h4" component="h1">
            {h.codigo}
          </Typography>
          <Typography color="text.secondary">
            {[
              [h.descripcion, h.marca, h.modelo].filter(Boolean).join(" "),
              h.serie && `Serie ${h.serie}`,
              h.area,
            ]
              .filter(Boolean)
              .join(" · ")}
          </Typography>
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 1 }}>
            <EstadoChip
              etiqueta={
                datos.inoperativaDesde
                  ? `Inoperativo desde ${dia(datos.inoperativaDesde)}`
                  : ETIQUETA_DE_ESTADO[h.estado]
              }
              color={COLOR_DE_ESTADO[h.estado]}
            />
            <EstadoChip
              etiqueta={h.frecuencia ? `Frecuencia: ${h.frecuencia}` : "Frecuencia sin definir"}
              color={h.frecuencia ? "info" : "default"}
            />
          </Box>
        </Box>
        <BotonDescargar texto="Historial en Excel" descargar={descargarExcel} />
      </Box>

      <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr 2fr" }, mb: 3 }}>
        <Dato etiqueta="Inspecciones" valor={datos.inspecciones} />
        <Dato etiqueta="Veces inoperativa" valor={datos.vecesInoperativa} />
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Falla más repetida
          </Typography>
          <Typography fontWeight={700} sx={{ mt: 0.5 }}>
            {datos.fallaMasRepetida ?? "Ninguna"}
          </Typography>
        </Paper>
      </Box>

      {datos.filas.length === 0 ? (
        <SinDatos>Esta herramienta todavía no tiene inspecciones.</SinDatos>
      ) : (
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Fecha</TableCell>
                <TableCell>Resultado</TableCell>
                <TableCell>Observación</TableCell>
                <TableCell>Inspector</TableCell>
                <TableCell>PDF</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {datos.filas.map((f) => (
                <TableRow key={f.id} hover>
                  <TableCell>{dia(f.fecha)}</TableCell>
                  <TableCell>
                    <EstadoChip
                      etiqueta={f.resultado === "inoperativo" ? "Inoperativo" : "Operativo"}
                      color={f.resultado === "inoperativo" ? "error" : "success"}
                    />
                  </TableCell>
                  <TableCell>{f.observacion || "—"}</TableCell>
                  <TableCell>{f.inspector || "—"}</TableCell>
                  <TableCell>
                    <BotonDescargar texto="PDF" variant="text" descargar={() => descargarInspeccion(f.id)} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        Para cambiar su estado o su frecuencia, edítela en{" "}
        <Link component={NextLink} href="/dashboard/config">
          Configuración
        </Link>
        .
      </Typography>
    </Box>
  );
}
