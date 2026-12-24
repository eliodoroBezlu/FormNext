"use client";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import type { MigracionResultado } from "../../infrastructure/adapters/inventarioAdapter";

/** Máximo de filas de cambios que se listan (el resto se cuenta). */
const MAX_FILAS = 200;

interface Props {
  abierto: boolean;
  nombreArchivo: string;
  vistaPrevia: MigracionResultado | null;
  resultado: MigracionResultado | null;
  trabajando: boolean;
  onAplicar: () => void;
  onCerrar: () => void;
}

function Cifra({ valor, texto, color }: { valor: number; texto: string; color?: string }) {
  return (
    <Box textAlign="center" minWidth={90}>
      <Typography variant="h5" fontWeight={700} color={color}>
        {valor}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {texto}
      </Typography>
    </Box>
  );
}

function Lista({ titulo, items, severidad }: { titulo: string; items: string[]; severidad: "info" | "warning" }) {
  if (items.length === 0) return null;
  return (
    <Alert severity={severidad} sx={{ "& .MuiAlert-message": { width: "100%" } }}>
      <Typography variant="body2" fontWeight={600} mb={0.5}>
        {titulo} ({items.length})
      </Typography>
      <Box display="flex" gap={0.5} flexWrap="wrap">
        {items.slice(0, 40).map((i) => (
          <Chip key={i} size="small" label={i} variant="outlined" />
        ))}
        {items.length > 40 && <Chip size="small" label={`y ${items.length - 40} más`} />}
      </Box>
    </Alert>
  );
}

/** Lo que dice un resultado (de la simulación o de la importación). */
function Resumen({ r }: { r: MigracionResultado }) {
  return (
    <Box display="flex" flexDirection="column" gap={2}>
      <Box display="flex" gap={2} flexWrap="wrap" justifyContent="space-around">
        <Cifra valor={r.creados} texto={r.simulado ? "se crearían" : "creados"} color="success.main" />
        <Cifra valor={r.actualizados} texto={r.simulado ? "cambiarían" : "actualizados"} color="warning.main" />
        <Cifra valor={r.sinCambios} texto="sin cambios" />
        <Cifra valor={r.omitidos} texto="omitidos" color={r.omitidos ? "error.main" : undefined} />
      </Box>
      <Lista
        titulo={r.simulado ? "Tipos de equipo que se crearían en el catálogo" : "Tipos de equipo nuevos en el catálogo"}
        items={r.tiposNuevos}
        severidad="warning"
      />
      <Lista
        titulo={r.simulado ? "Columnas que se agregarían como características" : "Características agregadas"}
        items={r.caracteristicasNuevas}
        severidad="info"
      />
      <Lista
        titulo="Responsables que no están en el padrón (quedan como texto)"
        items={r.responsablesSinPadron}
        severidad="info"
      />
      {r.cambios.length > 0 && (
        <Box>
          <Typography variant="subtitle2" mb={1}>
            Fila por fila
          </Typography>
          <Box sx={{ maxHeight: 280, overflow: "auto", border: 1, borderColor: "divider", borderRadius: 1 }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>Hoja · fila</TableCell>
                  <TableCell>Código</TableCell>
                  <TableCell>Qué pasa</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {r.cambios.slice(0, MAX_FILAS).map((c) => (
                  <TableRow key={`${c.hoja}-${c.fila}`}>
                    <TableCell>
                      {c.hoja} · {c.fila}
                    </TableCell>
                    <TableCell>{c.codigo}</TableCell>
                    <TableCell>{c.accion === "crear" ? "Nuevo" : `Cambia: ${c.campos.join(", ")}`}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
          {r.cambios.length > MAX_FILAS && (
            <Typography variant="caption" color="text.secondary">
              Y {r.cambios.length - MAX_FILAS} filas más.
            </Typography>
          )}
        </Box>
      )}
      {r.detalles.length > 0 && (
        <Box>
          <Typography variant="subtitle2" mb={1}>
            Avisos
          </Typography>
          <Box
            component="ul"
            sx={{ m: 0, pl: 2.5, maxHeight: 180, overflow: "auto", typography: "body2", color: "text.secondary" }}
          >
            {r.detalles.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </Box>
        </Box>
      )}
    </Box>
  );
}

/**
 * Importar el Excel en dos pasos: primero la vista previa (qué crea, qué
 * cambia campo por campo, qué agrega al catálogo), después aplicar. Al
 * aplicar, el backend respalda el inventario antes y dice dónde.
 */
export function DialogoImportacion({
  abierto,
  nombreArchivo,
  vistaPrevia,
  resultado,
  trabajando,
  onAplicar,
  onCerrar,
}: Props) {
  const nadaQueHacer =
    !!vistaPrevia &&
    vistaPrevia.creados + vistaPrevia.actualizados + vistaPrevia.tiposNuevos.length + vistaPrevia.caracteristicasNuevas.length === 0;
  return (
    <Dialog open={abierto} onClose={onCerrar} maxWidth="md" fullWidth>
      <DialogTitle>
        {resultado ? "Importación terminada" : "Vista previa de la importación"}
        <Typography variant="body2" color="text.secondary">
          {nombreArchivo}
        </Typography>
      </DialogTitle>
      <DialogContent dividers>
        {trabajando && (
          <Box display="flex" alignItems="center" gap={2} py={4} justifyContent="center">
            <CircularProgress size={24} />
            <Typography>{vistaPrevia ? "Importando… puede tardar unos minutos." : "Leyendo el Excel…"}</Typography>
          </Box>
        )}
        {!trabajando && vistaPrevia && (
          <Box display="flex" flexDirection="column" gap={2}>
            <Alert severity="info">
              Esto es lo que haría la importación. Todavía no se cambió nada. Las columnas del Excel mandan sobre lo
              cargado en pantalla para esos campos; lo que el Excel no trae se conserva.
            </Alert>
            <Resumen r={vistaPrevia} />
          </Box>
        )}
        {!trabajando && resultado && (
          <Box display="flex" flexDirection="column" gap={2}>
            {resultado.respaldo && (
              <Alert severity="success">
                Antes de importar se respaldó el inventario en <strong>{resultado.respaldo}</strong>.
              </Alert>
            )}
            <Resumen r={resultado} />
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button type="button" onClick={onCerrar} disabled={trabajando}>
          {resultado ? "Cerrar" : "Cancelar"}
        </Button>
        {vistaPrevia && !resultado && (
          <Button type="button" variant="contained" onClick={onAplicar} disabled={trabajando || nadaQueHacer}>
            {nadaQueHacer ? "No hay nada que cambiar" : "Aplicar importación"}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
