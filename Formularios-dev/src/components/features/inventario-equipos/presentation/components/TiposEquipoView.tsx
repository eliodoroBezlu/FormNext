"use client";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  IconButton,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { Add as AddIcon, Delete as DeleteIcon, Edit as EditIcon } from "@mui/icons-material";
import { useConfirmar } from "@/components/ui/feedback/Confirmacion";
import { useTiposEquipo } from "../../application/hooks/useTiposEquipo";
import type { ConfigTipoEquipo } from "../../domain/models/Equipo";
import { nombreDeTipo } from "../../domain/tiposEquipo";
import { DialogoTipoEquipo } from "./DialogoTipoEquipo";
import { TextoEditable } from "@/components/features/textos/presentation/components/TextoEditable";

/**
 * «Tipos de equipo»: el catálogo de herramientas y equipos que se pueden
 * cargar y las características que pide cada uno. Es lo que permite dejar el
 * Excel: un tipo nuevo (un tecle, un compresor) se crea aquí y desde ese
 * momento se cargan equipos de ese tipo en el inventario.
 */
export function TiposEquipoView() {
  const t = useTiposEquipo();
  const confirmar = useConfirmar();

  const darDeBaja = async (tipo: ConfigTipoEquipo) => {
    const enUso = t.equiposPorTipo[tipo.tipo_equipo] ?? 0;
    const ok = await confirmar({
      titulo: `¿Dar de baja «${nombreDeTipo(tipo)}»?`,
      mensaje: enUso
        ? `Hay ${enUso} equipos de este tipo. Siguen en el inventario, pero no se podrán cargar ni editar equipos de este tipo hasta restaurarlo.`
        : "No hay equipos de este tipo. Deja de ofrecerse al cargar equipos.",
      textoConfirmar: "Dar de baja",
      peligro: true,
    });
    if (ok) await t.darDeBaja(tipo);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} flexWrap="wrap" gap={2}>
        <Box>
          <Typography variant="h5" component="h1" fontWeight="bold">
            <TextoEditable clave="pagina.tipos-equipo.titulo" />
          </Typography>
          <Typography variant="body2" color="text.secondary">
            <TextoEditable clave="pagina.tipos-equipo.detalle" />
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={t.nuevo}>
          Nuevo tipo
        </Button>
      </Box>

      {t.error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {t.error}
        </Alert>
      )}

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Tipo</TableCell>
              <TableCell>Características</TableCell>
              <TableCell align="center">Equipos</TableCell>
              <TableCell align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {t.cargando && (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                  <CircularProgress size={24} />
                </TableCell>
              </TableRow>
            )}
            {!t.cargando && t.tipos.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                  Todavía no hay tipos de equipo.
                </TableCell>
              </TableRow>
            )}
            {t.tipos.map((tipo) => {
              const vigentes = tipo.campos.filter((c) => !c.obsoleto);
              const obsoletas = tipo.campos.length - vigentes.length;
              return (
                <TableRow key={tipo.tipo_equipo} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {nombreDeTipo(tipo)}
                    </Typography>
                    {nombreDeTipo(tipo) !== tipo.tipo_equipo && (
                      <Typography variant="caption" color="text.secondary">
                        Clave: {tipo.tipo_equipo}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Box display="flex" gap={0.5} flexWrap="wrap">
                      {vigentes.map((c) => (
                        <Chip key={c.name} size="small" label={c.required ? `${c.label} *` : c.label} variant="outlined" />
                      ))}
                      {obsoletas > 0 && <Chip size="small" label={`${obsoletas} obsoletas`} />}
                      {vigentes.length === 0 && obsoletas === 0 && (
                        <Typography variant="caption" color="text.secondary">
                          Sin características
                        </Typography>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell align="center">{t.equiposPorTipo[tipo.tipo_equipo] ?? 0}</TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    <Tooltip title="Editar">
                      <IconButton type="button" size="small" onClick={() => t.editar(tipo)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Dar de baja">
                      <IconButton type="button" size="small" color="error" onClick={() => darDeBaja(tipo)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <DialogoTipoEquipo edicion={t.edicion} guardar={t.guardar} onCerrar={t.cerrarEdicion} />

      {t.aviso && (
        <Snackbar
          key={t.aviso.mensaje}
          open
          autoHideDuration={5000}
          onClose={(_, motivo) => motivo !== "clickaway" && t.cerrarAviso()}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert onClose={t.cerrarAviso} severity={t.aviso.severidad} variant="filled" sx={{ width: "100%" }}>
            {t.aviso.mensaje}
          </Alert>
        </Snackbar>
      )}
    </Container>
  );
}
