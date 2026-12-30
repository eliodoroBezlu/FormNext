"use client";

import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Paper,
  Skeleton,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import dayjs from "dayjs";
import { Button } from "@/components/ui/buttons/Button";
import { EstadoChip } from "@/components/ui/feedback/EstadoChip";
import { claseDeEstado, COLOR_DE_ESTADO } from "@/lib/inventario/estadoEquipo";
import { useFueraDeUso, usePuedeCambiarEstado } from "../../application/hooks/useEstadoEquipos";
import type { EquipoFueraDeUso } from "../../domain/models/cambioEstado";
import { CambiarEstadoDialog } from "./CambiarEstadoDialog";
import { TextoEditable } from "@/components/features/textos/presentation/components/TextoEditable";

/** En una pantalla angosta van debajo del código: así el botón siempre se ve. */
const SOLO_ANCHA = { display: { xs: "none", md: "table-cell" } };

/** Los equipos que hoy no se pueden usar, por qué, y cómo devolverlos. */
export function FueraDeUsoView() {
  const { datos, error, cargando, recargar } = useFueraDeUso();
  const puedeCambiar = usePuedeCambiarEstado();
  const [texto, setTexto] = useState("");
  const [elegido, setElegido] = useState<EquipoFueraDeUso | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const visibles = useMemo(() => {
    const q = texto.trim().toLowerCase();
    return (datos ?? []).filter((e) => !q || `${e.codigo} ${e.descripcion ?? ""} ${e.area}`.toLowerCase().includes(q));
  }, [datos, texto]);

  return (
    <Box>
      <Typography variant="h4" component="h1">
        <TextoEditable clave="pagina.fuera-de-uso.titulo" />
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        <TextoEditable clave="pagina.fuera-de-uso.detalle" />
      </Typography>
      <TextField
        size="small"
        label="Buscar"
        placeholder="Código, descripción o área"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        sx={{ mb: 2, width: { xs: "100%", sm: 320 } }}
      />
      {error && <Alert severity="error">{error}</Alert>}
      {cargando && <Skeleton variant="rounded" height={280} />}
      {datos && (
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Equipo</TableCell>
                <TableCell sx={SOLO_ANCHA}>Área</TableCell>
                <TableCell>Estado</TableCell>
                <TableCell sx={SOLO_ANCHA}>Desde</TableCell>
                <TableCell sx={SOLO_ANCHA}>Por qué</TableCell>
                {puedeCambiar && <TableCell align="right">Acciones</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {visibles.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4, color: "text.secondary" }}>
                    {datos.length === 0 ? "No hay equipos fuera de uso." : "Ninguno coincide con la búsqueda."}
                  </TableCell>
                </TableRow>
              )}
              {visibles.map((e) => (
                <TableRow key={e.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={700}>
                      {e.codigo}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {e.descripcion}
                    </Typography>
                    <Typography variant="body2" sx={{ display: { md: "none" } }}>
                      {[e.area, e.desde && `desde el ${dayjs(e.desde).format("DD/MM/YYYY")}`].filter(Boolean).join(", ")}
                      <br />
                      {e.motivo ?? "Sin motivo anotado"}
                    </Typography>
                  </TableCell>
                  <TableCell sx={SOLO_ANCHA}>{e.area || "—"}</TableCell>
                  <TableCell>
                    <EstadoChip etiqueta={e.estado} color={COLOR_DE_ESTADO[claseDeEstado(e.estado)]} />
                  </TableCell>
                  <TableCell sx={SOLO_ANCHA}>{e.desde ? dayjs(e.desde).format("DD/MM/YYYY") : "—"}</TableCell>
                  <TableCell sx={SOLO_ANCHA}>{e.motivo ?? "Sin motivo anotado"}</TableCell>
                  {puedeCambiar && (
                    <TableCell align="right">
                      <Button type="button" size="small" variant="outlined" onClick={() => setElegido(e)}>
                        Cambiar estado
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      {elegido && (
        <CambiarEstadoDialog
          equipo={elegido}
          onCerrar={() => setElegido(null)}
          onCambiado={(estado) => {
            setAviso(`${elegido.codigo} pasó a ${estado}.`);
            setElegido(null);
            recargar();
          }}
        />
      )}
      <Snackbar open={aviso !== null} autoHideDuration={4000} onClose={() => setAviso(null)}>
        {aviso ? (
          <Alert severity="success" variant="filled" onClose={() => setAviso(null)}>
            {aviso}
          </Alert>
        ) : undefined}
      </Snackbar>
    </Box>
  );
}
