"use client";

import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Add as AddIcon } from "@mui/icons-material";
import { Controller, FormProvider } from "react-hook-form";
import { useFormularioTipo } from "../../application/hooks/useFormularioTipo";
import type { EdicionTipo } from "../../application/hooks/useTiposEquipo";
import type { ConfigTipoEquipo } from "../../domain/models/Equipo";
import { FilaCaracteristica } from "./FilaCaracteristica";

interface Props {
  edicion: EdicionTipo | null;
  guardar: (tipo: ConfigTipoEquipo) => Promise<void>;
  onCerrar: () => void;
}

/** Alta y edición de un tipo de equipo y sus características. */
export function DialogoTipoEquipo({ edicion, ...resto }: Props) {
  return edicion ? <FormularioTipo edicion={edicion} {...resto} /> : null;
}

function FormularioTipo({ edicion, guardar, onCerrar }: Props & { edicion: EdicionTipo }) {
  const f = useFormularioTipo({ edicion, guardar, onCerrar });
  const theme = useTheme();
  const pantallaChica = useMediaQuery(theme.breakpoints.down("sm"));
  const { control, getValues } = f.metodos;

  return (
    <Dialog open onClose={f.cerrar} maxWidth="md" fullWidth fullScreen={pantallaChica}>
      <FormProvider {...f.metodos}>
        <Box component="form" noValidate onSubmit={f.enviar} sx={{ display: "contents" }}>
          <DialogTitle>{f.creando ? "Nuevo tipo de equipo" : "Editar tipo de equipo"}</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={3}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name="nombre"
                    control={control}
                    rules={{ validate: (v) => !!v.trim() || "Escriba el nombre del tipo." }}
                    render={({ field, fieldState }) => (
                      <Box data-question-error={fieldState.error ? "true" : undefined}>
                        <TextField
                          {...field}
                          inputRef={field.ref}
                          onChange={(e) => {
                            f.nombreCambiado(e.target.value, getValues("tipo_equipo"), field.value);
                            field.onChange(e.target.value);
                          }}
                          label="Nombre"
                          placeholder="Tecle, Equipos de soldar…"
                          required
                          fullWidth
                          autoFocus
                          error={!!fieldState.error}
                          helperText={fieldState.error?.message ?? "Es lo que se ve al cargar y filtrar equipos."}
                        />
                      </Box>
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name="tipo_equipo"
                    control={control}
                    rules={{ validate: (v) => !!v.trim() || "Falta la clave del tipo." }}
                    render={({ field, fieldState }) => (
                      <Box data-question-error={fieldState.error ? "true" : undefined}>
                        <TextField
                          {...field}
                          inputRef={field.ref}
                          label="Clave"
                          required
                          fullWidth
                          disabled={!f.creando}
                          error={!!fieldState.error}
                          helperText={
                            fieldState.error?.message ??
                            (f.creando
                              ? "La guardan los equipos y la usan los formularios: después no se cambia."
                              : "No se cambia desde aquí: la guardan los equipos.")
                          }
                        />
                      </Box>
                    )}
                  />
                </Grid>
                <Grid size={12}>
                  <Controller
                    name="descripcion"
                    control={control}
                    render={({ field }) => (
                      <TextField {...field} inputRef={field.ref} label="Descripción (opcional)" fullWidth multiline minRows={1} />
                    )}
                  />
                </Grid>
              </Grid>

              <Box>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Box>
                    <Typography variant="subtitle1" fontWeight={600}>
                      Características
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Lo que se pide al cargar un equipo de este tipo (voltaje, capacidad, normativa…).
                    </Typography>
                  </Box>
                  <Button type="button" startIcon={<AddIcon />} onClick={f.agregar}>
                    Agregar
                  </Button>
                </Box>
                <Stack spacing={1.5}>
                  {f.filas.length === 0 && (
                    <Typography variant="body2" color="text.secondary">
                      Este tipo todavía no pide características.
                    </Typography>
                  )}
                  {f.filas.map((fila, i) => (
                    <FilaCaracteristica key={fila.id} indice={i} total={f.filas.length} onMover={f.mover} onQuitar={f.quitar} />
                  ))}
                </Stack>
              </Box>

              {f.problemas.length > 0 && (
                <Alert severity="warning">
                  {f.problemas.map((p) => (
                    <div key={p}>{p}</div>
                  ))}
                </Alert>
              )}
              {f.errorGuardar && <Alert severity="error">{f.errorGuardar}</Alert>}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button type="button" onClick={f.cerrar} disabled={f.guardando}>
              Cancelar
            </Button>
            <Button type="submit" variant="contained" disabled={f.guardando}>
              {f.guardando ? "Guardando…" : "Guardar"}
            </Button>
          </DialogActions>
        </Box>
      </FormProvider>
    </Dialog>
  );
}
